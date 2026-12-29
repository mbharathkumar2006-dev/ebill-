import base64
import json
import os
import uuid
from datetime import datetime, timedelta, timezone
from decimal import Decimal, InvalidOperation, ROUND_HALF_UP

import qrcode
from flask import Blueprint, Response, current_app, g, jsonify, request
try:
    from .auth import jwt_required
    from .database import is_integrity_error, transaction
except ImportError:
    from auth import jwt_required
    from database import is_integrity_error, transaction


billing_bp = Blueprint("billing", __name__)
_CENT = Decimal("0.01")
_DEFAULT_SLABS = [
    {"limit": 100, "rate": "3.50"},
    {"limit": 200, "rate": "5.00"},
    {"limit": None, "rate": "7.00"},
]
def _body():
    value = request.get_json(silent=True)
    return value if isinstance(value, dict) else None


def _amount(value):
    return format(Decimal(value).quantize(_CENT, rounding=ROUND_HALF_UP), ".2f")


def _decimal(value, field):
    if isinstance(value, bool) or value is None:
        raise ValueError(field)
    try:
        result = Decimal(str(value))
    except (InvalidOperation, ValueError):
        raise ValueError(field)
    if not result.is_finite() or result < 0 or result > Decimal("9999999999.99"):
        raise ValueError(field)
    return result.quantize(_CENT, rounding=ROUND_HALF_UP)


def _tariff_config():
    raw_slabs = os.getenv("EBILL_TARIFF_SLABS")
    try:
        slabs = json.loads(raw_slabs) if raw_slabs else _DEFAULT_SLABS
        if not isinstance(slabs, list) or not slabs:
            raise ValueError("EBILL_TARIFF_SLABS must be a non-empty JSON list")
        validated = []
        prior_limit = 0
        for index, slab in enumerate(slabs):
            if not isinstance(slab, dict) or "limit" not in slab or "rate" not in slab:
                raise ValueError("Each tariff slab requires limit and rate")
            limit = slab["limit"]
            if limit is not None:
                if isinstance(limit, bool) or not isinstance(limit, (int, float)):
                    raise ValueError("Tariff limits must increase or end with null")
                limit_value = Decimal(str(limit))
                if not limit_value.is_finite() or limit_value <= prior_limit:
                    raise ValueError("Tariff limits must increase or end with null")
                prior_limit = limit_value
            elif index != len(slabs) - 1:
                raise ValueError("Only the final tariff slab may have a null limit")
            rate = _decimal(slab["rate"], "tariff rate")
            validated.append((limit_value if limit is not None else None, rate))
        if validated[-1][0] is not None:
            raise ValueError("The final tariff slab limit must be null")

        fixed = _decimal(os.getenv("EBILL_FIXED_CHARGES", "50.00"), "fixed charges")
        additional = _decimal(os.getenv("EBILL_ADDITIONAL_CHARGES", "10.00"), "additional charges")
        tax_rate = Decimal(os.getenv("EBILL_TAX_RATE", "5.00"))
        if not tax_rate.is_finite() or tax_rate < 0 or tax_rate > 100:
            raise ValueError("EBILL_TAX_RATE must be between 0 and 100")
        return validated, fixed, additional, tax_rate
    except (ValueError, TypeError, InvalidOperation, json.JSONDecodeError) as error:
        raise RuntimeError("Invalid electricity tariff configuration") from error


def _energy_charges(units, slabs):
    charges = Decimal("0")
    lower_bound = Decimal("0")
    remaining = units
    for upper_bound, rate in slabs:
        slab_units = remaining if upper_bound is None else min(remaining, upper_bound - lower_bound)
        if slab_units > 0:
            charges += slab_units * rate
            remaining -= slab_units
        if remaining <= 0:
            break
        if upper_bound is not None:
            lower_bound = upper_bound
    if remaining > 0:
        raise RuntimeError("Configured tariff slabs do not cover the consumed units")
    return charges.quantize(_CENT, rounding=ROUND_HALF_UP)


def _bill_json(row):
    return {
        "id": str(row["id"]),
        "bill_id": str(row["id"]),
        "bill_number": row["bill_number"],
        "account_id": row["account_id"],
        "previous_reading": _amount(row["previous_reading"]),
        "current_reading": _amount(row["current_reading"]),
        "units_consumed": _amount(row["units_consumed"]),
        "energy_charges": _amount(row["energy_charges"]),
        "fixed_charges": _amount(row["fixed_charges"]),
        "additional_charges": _amount(row["additional_charges"]),
        "taxes": _amount(row["taxes"]),
        "previous_dues": _amount(row["previous_dues"]),
        "total_amount": _amount(row["total_amount"]),
        "payment_status": row["payment_status"],
        "created_at": row["created_at"].isoformat(),
        "due_date": (row["created_at"] + timedelta(days=14)).date().isoformat(),
        "paid_at": row["paid_at"].isoformat() if row["paid_at"] else None,
    }


def _reading_json(row):
    return {
        "persisted": True,
        "reading_id": str(row["id"]),
        "account_id": row["account_id"],
        "previous_reading": _amount(row["previous_reading"]),
        "current_reading": _amount(row["current_reading"]),
        "units_consumed": _amount(row["units_consumed"]),
        "created_at": row["created_at"].isoformat(),
    }


def _as_utc(value):
    if value is None:
        return None
    if isinstance(value, str):
        value = datetime.fromisoformat(value)
    if value.tzinfo is None:
        return value.replace(tzinfo=timezone.utc)
    return value.astimezone(timezone.utc)


def _iso(value):
    return value.isoformat() if value else None


def _client_payment_status(payment):
    if payment["status"] == "PENDING" and payment["confirm_after"] is not None:
        return "PROCESSING"
    return payment["status"]


def _remaining_seconds(confirm_after):
    deadline = _as_utc(confirm_after)
    if deadline is None:
        return 0
    return max(0, int((deadline - datetime.now(timezone.utc)).total_seconds() + 0.999))


def _pdf_literal(value):
    text = "".join(
        character if character.isprintable() else " "
        for character in str(value or "")
    ).encode("latin-1", "replace").decode("latin-1")
    return text.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")


def _receipt_pdf(receipt):
    operations = [
        "0.08 0.29 0.20 rg 0 730 612 62 re f",
        "BT /F2 22 Tf 48 754 Td (eBill) Tj ET",
        "BT /F1 10 Tf 48 738 Td (DEMO PAYMENT SIMULATION - NO REAL MONEY WAS TRANSFERRED) Tj ET",
        "0.08 0.29 0.20 RG 48 704 m 564 704 l S",
    ]

    def line(y, label, value, bold=False):
        font = "F2" if bold else "F1"
        operations.append(
            "BT /{} 11 Tf 52 {} Td ({}) Tj ET".format(font, y, _pdf_literal(label))
        )
        operations.append(
            "BT /{} 11 Tf 310 {} Td ({}) Tj ET".format(font, y, _pdf_literal(value))
        )

    operations.extend([
        "BT /F2 17 Tf 48 672 Td (Electricity Bill Payment Receipt) Tj ET",
        "BT /F1 10 Tf 48 650 Td (Receipt generated for a simulated payment demonstration.) Tj ET",
        "0.88 0.93 0.89 rg 48 611 516 24 re f",
    ])
    line(619, "Payment status", "PAID - DEMO", True)
    line(585, "Consumer name", receipt["consumer_name"])
    line(561, "Account ID", receipt["account_id"])
    line(537, "Bill number", receipt["bill_number"])
    line(513, "Transaction date", receipt["confirmed_at"])
    line(489, "Payment reference", receipt["payment_reference"])
    line(465, "Transaction ID", receipt["transaction_id"])
    line(441, "Meter units", _amount(receipt["units_consumed"]) + " kWh")
    operations.extend([
        "0.08 0.29 0.20 RG 48 417 m 564 417 l S",
        "BT /F2 13 Tf 48 395 Td (Bill charge breakdown) Tj ET",
        "BT /F1 8 Tf 48 48 Td (eBill demonstration portal) Tj ET",
    ])
    line(370, "Energy charges", "INR " + _amount(receipt["energy_charges"]))
    line(346, "Fixed charges", "INR " + _amount(receipt["fixed_charges"]))
    line(322, "Additional charges", "INR " + _amount(receipt["additional_charges"]))
    line(298, "Taxes", "INR " + _amount(receipt["taxes"]))
    line(274, "Previous dues", "INR " + _amount(receipt["previous_dues"]))
    operations.extend(["0.88 0.93 0.89 rg 48 230 516 28 re f"])
    line(239, "Total amount", "INR " + _amount(receipt["amount"]), True)
    operations.extend([
        "BT /F1 9 Tf 48 195 Td (This receipt confirms a simulated demo transaction only.) Tj ET",
        "BT /F1 9 Tf 48 179 Td (It is not proof of a real UPI or electricity-provider payment.) Tj ET",
    ])
    stream = ("\n".join(operations) + "\n").encode("latin-1")
    objects = [
        b"<< /Type /Catalog /Pages 2 0 R >>",
        b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] "
        b"/Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>",
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
        b"<< /Length " + str(len(stream)).encode("ascii") + b" >>\nstream\n"
        + stream + b"endstream",
    ]
    document = bytearray(b"%PDF-1.4\n")
    offsets = [0]
    for index, obj in enumerate(objects, start=1):
        offsets.append(len(document))
        document.extend("{} 0 obj\n".format(index).encode("ascii"))
        document.extend(obj)
        document.extend(b"\nendobj\n")
    xref_offset = len(document)
    document.extend("xref\n0 {}\n".format(len(objects) + 1).encode("ascii"))
    document.extend(b"0000000000 65535 f \n")
    for offset in offsets[1:]:
        document.extend("{:010d} 00000 n \n".format(offset).encode("ascii"))
    document.extend(
        "trailer\n<< /Size {} /Root 1 0 R >>\nstartxref\n{}\n%%EOF\n".format(
            len(objects) + 1, xref_offset
        ).encode("ascii")
    )
    return bytes(document)


@billing_bp.get("/account")
@jwt_required
def account():
    try:
        with transaction() as connection:
            with connection.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT account_id, consumer_name, meter_number, connection_type,
                           previous_reading, previous_dues, sample_data, created_at,
                           EXISTS (
                               SELECT 1
                               FROM meter_readings r
                               LEFT JOIN electricity_bills b ON b.reading_id = r.id
                               WHERE r.user_id = electricity_accounts.user_id AND b.id IS NULL
                           ) AS has_pending_reading
                    FROM electricity_accounts
                    WHERE user_id = %s
                    """,
                    (g.user_id,),
                )
                row = cursor.fetchone()
    except Exception:
        current_app.logger.exception("Account database operation failed")
        return jsonify({"error": "Account service is unavailable"}), 503
    if row is None:
        return jsonify({"error": "Electricity account not found"}), 404
    return jsonify({
        "account_id": row["account_id"],
        "consumer_name": row["consumer_name"],
        "meter_number": row["meter_number"],
        "connection_type": row["connection_type"],
        "previous_reading": _amount(row["previous_reading"]),
        "previous_dues": _amount(row["previous_dues"]),
        "has_pending_reading": bool(row["has_pending_reading"]),
        "sample_data": row["sample_data"],
        "notice": "Sample BESCOM-style demonstration data; not fetched from the real BESCOM system.",
        "created_at": row["created_at"].isoformat(),
    }), 200


@billing_bp.post("/readings")
@jwt_required
def create_reading():
    body = _body()
    if body is None:
        return jsonify({"error": "Request body must be a JSON object"}), 400
    request_id = body.get("request_id")
    if request_id is not None:
        if not isinstance(request_id, str):
            return jsonify({"error": "request_id must be a UUID string"}), 400
        try:
            request_id = str(uuid.UUID(request_id))
        except ValueError:
            return jsonify({"error": "request_id must be a UUID string"}), 400
    try:
        current = _decimal(body.get("current_reading"), "current_reading")
    except ValueError as error:
        return jsonify({"error": "{} must be a non-negative number".format(error.args[0])}), 400

    try:
        with transaction(immediate=True) as connection:
            with connection.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT account_id, previous_reading
                    FROM electricity_accounts WHERE user_id = %s FOR UPDATE
                    """,
                    (g.user_id,),
                )
                account_row = cursor.fetchone()
                if account_row is None:
                    return jsonify({"error": "Electricity account not found"}), 404

                if request_id is not None:
                    cursor.execute(
                        """
                        SELECT id, account_id, previous_reading, current_reading,
                               units_consumed, created_at
                        FROM meter_readings
                        WHERE user_id = %s AND idempotency_key = %s
                        """,
                        (g.user_id, request_id),
                    )
                    existing = cursor.fetchone()
                    if existing is not None:
                        return jsonify(_reading_json(existing)), 200

                cursor.execute(
                    """
                    SELECT 1 FROM meter_readings r
                    LEFT JOIN electricity_bills b ON b.reading_id = r.id
                    WHERE r.user_id = %s AND b.id IS NULL
                    LIMIT 1
                    """,
                    (g.user_id,),
                )
                if cursor.fetchone():
                    return jsonify({"error": "Generate a bill for the latest reading before submitting another"}), 409

                previous = account_row["previous_reading"]
                if current < previous:
                    return jsonify({"error": "current_reading cannot be less than the previous reading"}), 400
                reading_id = uuid.uuid4()
                units = current - previous
                cursor.execute(
                    """
                    INSERT INTO meter_readings
                        (id, user_id, account_id, idempotency_key,
                         previous_reading, current_reading, units_consumed)
                    VALUES (%s, %s, %s, %s, %s, %s, %s)
                    """,
                    (
                        reading_id, g.user_id, account_row["account_id"], request_id,
                        previous, current, units,
                    ),
                )
                if cursor.rowcount != 1:
                    raise RuntimeError("Meter reading insert was not confirmed")
                cursor.execute(
                    """
                    UPDATE electricity_accounts
                    SET previous_reading = %s, updated_at = NOW()
                    WHERE user_id = %s
                    """,
                    (current, g.user_id),
                )
                if cursor.rowcount != 1:
                    raise RuntimeError("Meter account update was not confirmed")
                cursor.execute(
                    """
                    SELECT id, account_id, previous_reading, current_reading,
                           units_consumed, created_at
                    FROM meter_readings
                    WHERE id = %s AND user_id = %s
                    """,
                    (reading_id, g.user_id),
                )
                saved = cursor.fetchone()
                if saved is None:
                    raise RuntimeError("Inserted meter reading could not be verified")
    except Exception:
        current_app.logger.exception("Meter reading database operation failed")
        return jsonify({"error": "Reading service is unavailable"}), 503
    return jsonify(_reading_json(saved)), 201


@billing_bp.post("/generate-bill")
@jwt_required
def generate_bill():
    try:
        slabs, fixed, additional, tax_rate = _tariff_config()
        with transaction() as connection:
            with connection.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT r.id AS reading_id, r.account_id, r.units_consumed,
                           r.previous_reading, r.current_reading,
                           a.previous_dues
                    FROM meter_readings r
                    JOIN electricity_accounts a
                      ON a.user_id = r.user_id AND a.account_id = r.account_id
                    LEFT JOIN electricity_bills b ON b.reading_id = r.id
                    WHERE r.user_id = %s AND b.id IS NULL
                    ORDER BY r.created_at DESC
                    LIMIT 1 FOR UPDATE OF r
                    """,
                    (g.user_id,),
                )
                reading = cursor.fetchone()
                if reading is None:
                    return jsonify({"error": "No unbilled meter reading is available"}), 404

                units = reading["units_consumed"]
                energy = _energy_charges(units, slabs)
                taxes = ((energy + fixed + additional) * tax_rate / Decimal("100")).quantize(
                    _CENT, rounding=ROUND_HALF_UP
                )
                dues = reading["previous_dues"]
                total = (energy + fixed + additional + taxes + dues).quantize(
                    _CENT, rounding=ROUND_HALF_UP
                )
                bill_id = uuid.uuid4()
                bill_number = "EB-" + uuid.uuid4().hex[:12].upper()
                cursor.execute(
                    """
                    INSERT INTO electricity_bills
                        (id, bill_number, user_id, account_id, reading_id, units_consumed,
                         energy_charges, fixed_charges, additional_charges, taxes,
                         previous_dues, total_amount)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                    """,
                    (
                        bill_id, bill_number, g.user_id, reading["account_id"],
                        reading["reading_id"], units, energy, fixed, additional,
                        taxes, dues, total,
                    ),
                )
                cursor.execute(
                    """
                    SELECT b.id, b.bill_number, b.account_id, b.units_consumed,
                           b.energy_charges, b.fixed_charges, b.additional_charges,
                           b.taxes, b.previous_dues, b.total_amount, b.payment_status,
                           b.created_at, b.paid_at, r.previous_reading, r.current_reading
                    FROM electricity_bills b
                    JOIN meter_readings r ON r.id = b.reading_id
                    WHERE b.id = %s
                    """,
                    (bill_id,),
                )
                bill = cursor.fetchone()
    except RuntimeError:
        return jsonify({"error": "Tariff configuration is invalid"}), 500
    except Exception as error:
        if is_integrity_error(error):
            return jsonify({"error": "A bill has already been generated for this reading"}), 409
        current_app.logger.exception("Bill generation failed")
        return jsonify({"error": "Bill generation service is unavailable"}), 503
    return jsonify({"bill": _bill_json(bill)}), 201


@billing_bp.get("/bills")
@jwt_required
def list_bills():
    try:
        with transaction() as connection:
            with connection.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT b.id, b.bill_number, b.account_id, b.units_consumed,
                           b.energy_charges, b.fixed_charges, b.additional_charges,
                           b.taxes, b.previous_dues, b.total_amount, b.payment_status,
                           b.created_at, b.paid_at, r.previous_reading, r.current_reading
                    FROM electricity_bills b
                    JOIN meter_readings r ON r.id = b.reading_id
                    WHERE b.user_id = %s
                    ORDER BY b.created_at DESC
                    """,
                    (g.user_id,),
                )
                rows = cursor.fetchall()
    except Exception:
        current_app.logger.exception("Bill history database operation failed")
        return jsonify({"error": "Bill history service is unavailable"}), 503
    return jsonify({"bills": [_bill_json(row) for row in rows]}), 200


@billing_bp.get("/bills/<bill_id>")
@jwt_required
def get_bill(bill_id):
    try:
        with transaction() as connection:
            with connection.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT b.id, b.bill_number, b.account_id, b.units_consumed,
                           b.energy_charges, b.fixed_charges, b.additional_charges,
                           b.taxes, b.previous_dues, b.total_amount, b.payment_status,
                           b.created_at, b.paid_at, r.previous_reading, r.current_reading
                    FROM electricity_bills b
                    JOIN meter_readings r ON r.id = b.reading_id
                    WHERE b.user_id = %s AND (b.id = %s OR b.bill_number = %s)
                    """,
                    (g.user_id, bill_id, bill_id),
                )
                row = cursor.fetchone()
    except Exception:
        current_app.logger.exception("Bill lookup database operation failed")
        return jsonify({"error": "Bill service is unavailable"}), 503
    if row is None:
        return jsonify({"error": "Bill not found"}), 404
    return jsonify({"bill": _bill_json(row)}), 200


@billing_bp.post("/payment/create")
@jwt_required
def create_payment():
    body = _body()
    if body is None or not isinstance(body.get("bill_id"), str):
        return jsonify({"error": "bill_id is required"}), 400
    bill_id = body["bill_id"].strip()
    payment = None
    bill = None
    try:
        with transaction(immediate=True) as connection:
            with connection.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT b.id, b.bill_number, b.account_id, b.total_amount,
                           b.payment_status, a.consumer_name
                    FROM electricity_bills b
                    JOIN electricity_accounts a
                      ON a.user_id = b.user_id AND a.account_id = b.account_id
                    WHERE b.user_id = %s AND (CAST(b.id AS TEXT) = %s OR b.bill_number = %s)
                    FOR UPDATE OF b
                    """,
                    (g.user_id, bill_id, bill_id),
                )
                bill = cursor.fetchone()
                if bill is None:
                    return jsonify({"error": "Bill not found"}), 404
                if bill["payment_status"] == "PAID":
                    return jsonify({"error": "Bill is already paid"}), 409
                cursor.execute(
                    """
                    SELECT id, payment_reference, amount, status, transaction_id,
                           processing_started_at, confirm_after, created_at, confirmed_at
                    FROM payments
                    WHERE user_id = %s AND bill_id = %s
                      AND payment_reference LIKE 'DEMO-%'
                      AND status = 'PENDING'
                    ORDER BY created_at DESC
                    LIMIT 1
                    FOR UPDATE
                    """,
                    (g.user_id, bill["id"]),
                )
                payment = cursor.fetchone()
                if payment is None:
                    payment_id = uuid.uuid4()
                    payment_reference = "DEMO-" + uuid.uuid4().hex[:20].upper()
                    cursor.execute(
                        """
                        INSERT INTO payments (id, payment_reference, bill_id, user_id, amount)
                        VALUES (%s, %s, %s, %s, %s)
                        """,
                        (payment_id, payment_reference, bill["id"], g.user_id, bill["total_amount"]),
                    )
                    cursor.execute(
                        """
                        SELECT id, payment_reference, amount, status, transaction_id,
                               processing_started_at, confirm_after, created_at, confirmed_at
                        FROM payments WHERE id = %s
                        """,
                        (payment_id,),
                    )
                    payment = cursor.fetchone()
    except Exception:
        current_app.logger.exception("Payment creation failed")
        return jsonify({"error": "Payment creation service is unavailable"}), 503

    qr_image = qrcode.make("EBILL DEMO PAYMENT|{}|INR {}".format(
        payment["payment_reference"], _amount(payment["amount"])
    ))
    from io import BytesIO
    buffer = BytesIO()
    qr_image.save(buffer, format="PNG")
    qr_data_uri = "data:image/png;base64," + base64.b64encode(buffer.getvalue()).decode("ascii")
    return jsonify({
        "payment_reference": payment["payment_reference"],
        "bill_id": str(bill["id"]),
        "bill_number": bill["bill_number"],
        "account_id": bill["account_id"],
        "consumer_name": bill["consumer_name"],
        "amount": _amount(payment["amount"]),
        "currency": "INR",
        "status": _client_payment_status(payment),
        "processing_started_at": _iso(payment["processing_started_at"]),
        "confirm_after": _iso(payment["confirm_after"]),
        "transaction_id": payment["transaction_id"],
        "provider": "DEMO",
        "qr_code_data_uri": qr_data_uri,
        "notice": "Demo Payment Simulation only. No UPI transfer or real payment is made.",
    }), 201


@billing_bp.get("/payment/config")
@jwt_required
def payment_config():
    return jsonify({
        "provider": "DEMO",
        "environment": "simulation",
        "duration_seconds": 30,
        "real_payment": False,
    }), 200


@billing_bp.post("/payment/status/<payment_reference>")
@jwt_required
def demo_payment_status(payment_reference):
    if not payment_reference.startswith("DEMO-"):
        return jsonify({"error": "Invalid demo payment reference"}), 400
    try:
        with transaction(immediate=True) as connection:
            with connection.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT p.id, p.payment_reference, p.bill_id, p.amount, p.status,
                           p.transaction_id, p.processing_started_at, p.confirm_after,
                           p.created_at, p.confirmed_at, b.bill_number, b.account_id,
                           b.payment_status, a.consumer_name
                    FROM payments p
                    JOIN electricity_bills b ON b.id = p.bill_id
                    JOIN electricity_accounts a
                      ON a.user_id = b.user_id AND a.account_id = b.account_id
                    WHERE p.payment_reference = %s AND p.user_id = %s
                    FOR UPDATE OF b
                    """,
                    (payment_reference, g.user_id),
                )
                payment = cursor.fetchone()
                if payment is None:
                    return jsonify({"error": "Payment not found"}), 404

                if (
                    payment["status"] == "PENDING"
                    and payment["confirm_after"] is not None
                    and _as_utc(payment["confirm_after"]) <= datetime.now(timezone.utc)
                ):
                    if payment["payment_status"] == "PAID":
                        return jsonify({"error": "Bill has already been paid"}), 409
                    transaction_id = "DEMO-TXN-" + uuid.uuid4().hex[:20].upper()
                    cursor.execute(
                        """
                        UPDATE payments
                        SET status = 'SUCCESS', transaction_id = %s, confirmed_at = NOW()
                        WHERE id = %s AND user_id = %s AND status = 'PENDING'
                          AND confirm_after IS NOT NULL
                        """,
                        (transaction_id, payment["id"], g.user_id),
                    )
                    cursor.execute(
                        """
                        UPDATE electricity_bills
                        SET payment_status = 'PAID', paid_at = NOW()
                        WHERE id = %s AND user_id = %s AND payment_status = 'UNPAID'
                        """,
                        (payment["bill_id"], g.user_id),
                    )
                    if cursor.rowcount != 1:
                        raise RuntimeError("Bill could not be marked paid")
                    cursor.execute(
                        """
                        UPDATE electricity_accounts
                        SET previous_dues = 0, updated_at = NOW()
                        WHERE user_id = %s AND account_id = %s
                        """,
                        (g.user_id, payment["account_id"]),
                    )
                    cursor.execute(
                        """
                        SELECT p.id, p.payment_reference, p.bill_id, p.amount, p.status,
                               p.transaction_id, p.processing_started_at, p.confirm_after,
                               p.created_at, p.confirmed_at, b.bill_number, b.account_id,
                               b.payment_status, a.consumer_name
                        FROM payments p
                        JOIN electricity_bills b ON b.id = p.bill_id
                        JOIN electricity_accounts a
                          ON a.user_id = b.user_id AND a.account_id = b.account_id
                        WHERE p.id = %s AND p.user_id = %s
                        """,
                        (payment["id"], g.user_id),
                    )
                    payment = cursor.fetchone()
    except Exception:
        current_app.logger.exception("Demo payment status lookup failed")
        return jsonify({"error": "Payment status service is unavailable"}), 503

    return jsonify({
        "payment_reference": payment["payment_reference"],
        "bill_id": str(payment["bill_id"]),
        "bill_number": payment["bill_number"],
        "account_id": payment["account_id"],
        "consumer_name": payment["consumer_name"],
        "amount": _amount(payment["amount"]),
        "status": _client_payment_status(payment),
        "transaction_id": payment["transaction_id"],
        "created_at": _iso(payment["created_at"]),
        "processing_started_at": _iso(payment["processing_started_at"]),
        "confirm_after": _iso(payment["confirm_after"]),
        "confirmed_at": _iso(payment["confirmed_at"]),
        "remaining_seconds": _remaining_seconds(payment["confirm_after"]),
        "notice": "Demo Payment Simulation only. No real money is transferred.",
    }), 200


@billing_bp.post("/payment/confirm")
@jwt_required
def confirm_payment():
    body = _body()
    if body is None:
        return jsonify({"error": "Request body must be a JSON object"}), 400
    reference = body.get("payment_reference")
    if not isinstance(reference, str) or not reference.startswith("DEMO-"):
        return jsonify({"error": "A valid demo payment reference is required"}), 400
    reference = reference.strip()
    started_at = None
    confirm_after = None
    try:
        with transaction(immediate=True) as connection:
            with connection.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT p.id, p.payment_reference, p.bill_id, p.amount, p.status,
                           p.transaction_id, p.processing_started_at, p.confirm_after,
                           p.confirmed_at, b.bill_number, b.account_id, b.payment_status,
                           a.consumer_name
                    FROM payments p
                    JOIN electricity_bills b ON b.id = p.bill_id
                    JOIN electricity_accounts a
                      ON a.user_id = b.user_id AND a.account_id = b.account_id
                    WHERE p.payment_reference = %s AND p.user_id = %s
                    FOR UPDATE OF b
                    """,
                    (reference, g.user_id),
                )
                payment = cursor.fetchone()
                if payment is None:
                    return jsonify({"error": "Payment not found"}), 404
                if payment["status"] == "SUCCESS":
                    return jsonify({
                        "payment_reference": payment["payment_reference"],
                        "status": "SUCCESS",
                        "transaction_id": payment["transaction_id"],
                        "amount": _amount(payment["amount"]),
                    }), 200
                if payment["status"] != "PENDING":
                    return jsonify({"error": "Payment can no longer be started"}), 409
                if payment["payment_status"] == "PAID":
                    return jsonify({"error": "Bill has already been paid"}), 409
                if payment["confirm_after"] is None:
                    started_at = datetime.now(timezone.utc)
                    confirm_after = started_at + timedelta(seconds=30)
                    cursor.execute(
                        """
                        UPDATE payments
                        SET processing_started_at = %s, confirm_after = %s
                        WHERE id = %s AND user_id = %s AND status = 'PENDING'
                          AND confirm_after IS NULL
                        """,
                        (started_at, confirm_after, payment["id"], g.user_id),
                    )
                    if cursor.rowcount != 1:
                        raise RuntimeError("Demo payment processing could not be started")
                else:
                    started_at = payment["processing_started_at"]
                    confirm_after = payment["confirm_after"]
    except Exception:
        current_app.logger.exception("Demo payment processing could not be started")
        return jsonify({"error": "Payment processing service is unavailable"}), 503

    return jsonify({
        "payment_reference": reference,
        "bill_id": str(payment["bill_id"]),
        "bill_number": payment["bill_number"],
        "account_id": payment["account_id"],
        "consumer_name": payment["consumer_name"],
        "status": "PROCESSING",
        "processing_started_at": _iso(started_at),
        "confirm_after": _iso(confirm_after),
        "remaining_seconds": _remaining_seconds(confirm_after),
        "transaction_id": None,
        "amount": _amount(payment["amount"]),
        "notice": "Demo Payment Simulation is processing. No real payment is made.",
    }), 200


@billing_bp.get("/payment/history")
@jwt_required
def payment_history():
    try:
        with transaction() as connection:
            with connection.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT p.payment_reference, p.bill_id, b.bill_number, p.amount,
                           p.status, p.transaction_id, p.created_at, p.confirmed_at,
                           p.processing_started_at, p.confirm_after
                    FROM payments p
                    JOIN electricity_bills b ON b.id = p.bill_id
                    WHERE p.user_id = %s
                    ORDER BY p.created_at DESC
                    """,
                    (g.user_id,),
                )
                rows = cursor.fetchall()
    except Exception:
        current_app.logger.exception("Payment history database operation failed")
        return jsonify({"error": "Payment history service is unavailable"}), 503
    return jsonify({"payments": [{
        "payment_reference": row["payment_reference"],
        "bill_id": str(row["bill_id"]),
        "bill_number": row["bill_number"],
        "amount": _amount(row["amount"]),
        "status": _client_payment_status(row),
        "transaction_id": row["transaction_id"],
        "created_at": _iso(row["created_at"]),
        "processing_started_at": _iso(row["processing_started_at"]),
        "confirm_after": _iso(row["confirm_after"]),
        "remaining_seconds": _remaining_seconds(row["confirm_after"]),
        "confirmed_at": _iso(row["confirmed_at"]),
    } for row in rows]}), 200


@billing_bp.get("/payment/receipt/<payment_reference>")
@jwt_required
def payment_receipt(payment_reference):
    if not payment_reference.startswith("DEMO-"):
        return jsonify({"error": "Only completed demo payments have a downloadable receipt"}), 400
    try:
        with transaction() as connection:
            with connection.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT p.payment_reference, p.transaction_id, p.amount, p.status,
                           p.confirmed_at, b.bill_number, b.account_id, b.units_consumed,
                           b.energy_charges, b.fixed_charges, b.additional_charges,
                           b.taxes, b.previous_dues, a.consumer_name
                    FROM payments p
                    JOIN electricity_bills b ON b.id = p.bill_id AND b.user_id = p.user_id
                    JOIN electricity_accounts a
                      ON a.user_id = p.user_id AND a.account_id = b.account_id
                    WHERE p.payment_reference = %s AND p.user_id = %s
                      AND p.status = 'SUCCESS'
                    """,
                    (payment_reference, g.user_id),
                )
                receipt = cursor.fetchone()
    except Exception:
        current_app.logger.exception("Demo payment receipt lookup failed")
        return jsonify({"error": "Receipt service is unavailable"}), 503
    if receipt is None:
        return jsonify({"error": "Paid demo receipt not found"}), 404
    if not receipt["transaction_id"] or not receipt["confirmed_at"]:
        current_app.logger.error("Successful demo payment is missing receipt fields: %s", payment_reference)
        return jsonify({"error": "Receipt data is incomplete"}), 500
    content = _receipt_pdf({
        "consumer_name": receipt["consumer_name"],
        "account_id": receipt["account_id"],
        "bill_number": receipt["bill_number"],
        "confirmed_at": _iso(receipt["confirmed_at"]),
        "payment_reference": receipt["payment_reference"],
        "transaction_id": receipt["transaction_id"],
        "amount": receipt["amount"],
        "units_consumed": receipt["units_consumed"],
        "energy_charges": receipt["energy_charges"],
        "fixed_charges": receipt["fixed_charges"],
        "additional_charges": receipt["additional_charges"],
        "taxes": receipt["taxes"],
        "previous_dues": receipt["previous_dues"],
    })
    return Response(
        content,
        mimetype="application/pdf",
        headers={
            "Content-Disposition": 'attachment; filename="eBill-receipt-{}.pdf"'.format(payment_reference),
            "Cache-Control": "no-store",
        },
    )
