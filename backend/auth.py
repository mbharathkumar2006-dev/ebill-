import hashlib
import hmac
import json
import os
import re
import secrets
import smtplib
import ssl
import time
import uuid
from datetime import datetime, timedelta, timezone
from urllib import request as urllib_request
from email.message import EmailMessage
from functools import wraps
from pathlib import Path

import jwt
from flask import Blueprint, current_app, g, jsonify, request
from werkzeug.security import check_password_hash, generate_password_hash

try:
    from .database import is_integrity_error, transaction
except ImportError:
    from database import is_integrity_error, transaction


def _load_local_env():
    env_path = Path(__file__).resolve().with_name(".env")
    if not env_path.exists():
        return
    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        if key and key not in os.environ:
            os.environ[key] = value


_load_local_env()


auth_bp = Blueprint("auth", __name__)
_EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
_ACCOUNT_RE = re.compile(r"^\d{10}$")
_OTP_RE = re.compile(r"^\d{6}$")
_OTP_TTL_SECONDS = 600
_OTP_MAX_ATTEMPTS = 5
_OTP_RESEND_SECONDS = 60
_OTP_HOURLY_LIMIT = 5


def _random_account_number():
    return str(secrets.randbelow(9_000_000_000) + 1_000_000_000)


def _json_body():
    body = request.get_json(silent=True)
    if not isinstance(body, dict):
        return None
    return body


def _jwt_secret():
    secret = os.getenv("JWT_SECRET")
    if not secret:
        raise RuntimeError("JWT_SECRET is not configured")
    return secret


def _create_token(user_id, token_version):
    now = datetime.now(timezone.utc)
    claims = {
        "sub": str(user_id),
        "ver": token_version,
        "iat": now,
        "exp": now + timedelta(hours=12),
        "iss": "ebill-demo",
        "jti": str(uuid.uuid4()),
    }
    return jwt.encode(claims, _jwt_secret(), algorithm="HS256")


def _otp_digest(challenge_id, code):
    value = f"ebill-otp:{challenge_id}:{code}".encode("utf-8")
    return hmac.new(_jwt_secret().encode("utf-8"), value, hashlib.sha256).hexdigest()


def _smtp_settings():
    username = os.getenv("OTP_SMTP_USERNAME", os.getenv("SMTP_EMAIL", "")).strip()
    password = os.getenv("OTP_SMTP_PASSWORD", os.getenv("SMTP_PASSWORD", "")).strip()
    password = "".join(password.split())
    host = os.getenv("OTP_SMTP_HOST", "smtp.gmail.com").strip()
    sender = os.getenv("OTP_FROM_EMAIL", os.getenv("SMTP_EMAIL", username)).strip()
    if not host or not sender:
        raise RuntimeError("OTP_SMTP_USERNAME is required when OTP_FROM_EMAIL is not set")
    if bool(username) != bool(password):
        raise RuntimeError("OTP_SMTP_USERNAME and OTP_SMTP_PASSWORD must be configured together")
    use_ssl = os.getenv("OTP_SMTP_SSL", "").strip().lower() in {"1", "true", "yes"}
    use_starttls = os.getenv("OTP_SMTP_STARTTLS", "true").strip().lower() not in {"0", "false", "no"}
    if not use_ssl and not use_starttls:
        raise RuntimeError("Email OTP requires SMTP SSL or STARTTLS")
    try:
        port = int(os.getenv(
            "OTP_SMTP_PORT",
            os.getenv("SMTP_PORT", "465" if use_ssl else "587"),
        ))
    except ValueError as error:
        raise RuntimeError("OTP_SMTP_PORT must be a valid port number") from error
    if not 1 <= port <= 65535:
        raise RuntimeError("OTP_SMTP_PORT must be between 1 and 65535")
    return host, port, sender, username, password, use_ssl, use_starttls


def _send_otp_email(settings, email, code, purpose):
    if isinstance(settings, tuple) and settings[0] == "resend":
        _provider, api_key, sender = settings
        action = "create your eBill account" if purpose == "register" else "sign in to eBill"
        payload = json.dumps({
            "from": sender,
            "to": [email],
            "subject": "Your eBill verification code",
            "text": (
                f"Your verification code to {action} is {code}.\n\n"
                "This code expires in 10 minutes. If you did not request it, you can ignore this email."
            ),
        }).encode("utf-8")
        http_request = urllib_request.Request(
            "https://api.resend.com/emails",
            data=payload,
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
            },
            method="POST",
        )
        try:
            with urllib_request.urlopen(http_request, timeout=10) as response:
                if response.status not in (200, 201, 202):
                    raise RuntimeError(f"Resend returned HTTP {response.status}")
        except Exception as error:
            raise RuntimeError("Resend email delivery failed") from error
        return

    host, port, sender, username, password, use_ssl, use_starttls = settings
    message = EmailMessage()
    message["Subject"] = "Your eBill verification code"
    message["From"] = sender
    message["To"] = email
    action = "create your eBill account" if purpose == "register" else "sign in to eBill"
    message.set_content(
        f"Your verification code to {action} is {code}.\n\n"
        f"This code expires in 10 minutes. If you did not request it, you can ignore this email."
    )
    if use_ssl:
        client = smtplib.SMTP_SSL(host, port, timeout=10, context=ssl.create_default_context())
    else:
        client = smtplib.SMTP(host, port, timeout=10)
    with client:
        if not use_ssl and use_starttls:
            client.ehlo()
            client.starttls(context=ssl.create_default_context())
            client.ehlo()
        if username:
            client.login(username, password)
        client.send_message(message)


def _mask_email(email):
    local, domain = email.split("@", 1)
    return f"{local[:1]}***@{domain}"


def _issue_otp_challenge(email, purpose, payload, deliver=True):
    resend_api_key = os.getenv("RESEND_API_KEY", "").strip()
    if resend_api_key:
        sender = os.getenv("RESEND_FROM_EMAIL", os.getenv("OTP_FROM_EMAIL", "")).strip()
        if not sender:
            current_app.logger.error("Email OTP configuration error: RESEND_FROM_EMAIL is not set")
            return jsonify({"error": "Email OTP is unavailable; check the server email configuration."}), 503
        smtp = ("resend", resend_api_key, sender)
    else:
        try:
            smtp = _smtp_settings()
        except (RuntimeError, ValueError) as error:
            current_app.logger.error("Email OTP configuration error: %s", error)
            return jsonify({"error": "Email OTP is unavailable; check the server SMTP configuration."}), 503

    now = time.time()
    request_ip = request.remote_addr or "unknown"
    challenge_id = str(uuid.uuid4())
    code = f"{secrets.randbelow(1_000_000):06d}"
    superseded = []
    try:
        with transaction(immediate=True) as connection:
            with connection.cursor() as cursor:
                cursor.execute(
                    "DELETE FROM auth_otp_challenges WHERE created_at < %s",
                    (now - 86400,),
                )
                cursor.execute(
                    """
                    SELECT created_at FROM auth_otp_challenges
                    WHERE email = %s AND purpose = %s AND created_at >= %s
                    ORDER BY created_at DESC
                    """,
                    (email, purpose, now - 3600),
                )
                recent = [float(row["created_at"]) for row in cursor.fetchall()]
                retry_after = 0
                if recent and now - recent[0] < _OTP_RESEND_SECONDS:
                    retry_after = int(_OTP_RESEND_SECONDS - (now - recent[0])) + 1
                elif len(recent) >= _OTP_HOURLY_LIMIT:
                    retry_after = int(3600 - (now - recent[-1])) + 1
                cursor.execute(
                    """
                    SELECT created_at FROM auth_otp_challenges
                    WHERE request_ip = %s AND created_at >= %s
                    ORDER BY created_at DESC
                    """,
                    (request_ip, now - 3600),
                )
                ip_recent = [float(row["created_at"]) for row in cursor.fetchall()]
                if len(ip_recent) >= 20:
                    retry_after = max(retry_after, int(3600 - (now - ip_recent[-1])) + 1)
                if retry_after:
                    return jsonify({
                        "error": "Please wait before requesting another verification code.",
                        "retry_after": retry_after,
                    }), 429
                cursor.execute(
                    """
                    SELECT id, payload FROM auth_otp_challenges
                    WHERE email = %s AND purpose = %s AND consumed = 0
                    """,
                    (email, purpose),
                )
                superseded = [(row["id"], row["payload"]) for row in cursor.fetchall()]
                cursor.execute(
                    """
                    UPDATE auth_otp_challenges SET consumed = 1, payload = NULL
                    WHERE email = %s AND purpose = %s AND consumed = 0
                    """,
                    (email, purpose),
                )
                cursor.execute(
                    """
                    INSERT INTO auth_otp_challenges
                        (id, purpose, email, request_ip, code_hash, payload, expires_at, created_at)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                    """,
                    (
                        challenge_id, purpose, email, request_ip, _otp_digest(challenge_id, code),
                        json.dumps(payload) if payload is not None else None,
                        now + _OTP_TTL_SECONDS, now,
                    ),
                )
    except Exception:
        current_app.logger.exception("OTP challenge creation failed")
        return jsonify({"error": "Verification service is unavailable."}), 503

    if deliver:
        try:
            _send_otp_email(smtp, email, code, purpose)
        except (OSError, RuntimeError, ValueError, smtplib.SMTPException):
            try:
                with transaction(immediate=True) as connection:
                    with connection.cursor() as cursor:
                        cursor.execute("DELETE FROM auth_otp_challenges WHERE id = %s", (challenge_id,))
                        for previous_id, previous_payload in superseded:
                            cursor.execute(
                                """
                                UPDATE auth_otp_challenges
                                SET consumed = 0, payload = %s WHERE id = %s
                                """,
                                (previous_payload, previous_id),
                            )
            except Exception:
                current_app.logger.exception("Failed to remove an undelivered OTP challenge")
            current_app.logger.exception("OTP email delivery failed")
            return jsonify({"error": "Could not deliver the verification email. Check SMTP settings and try again."}), 503

    return {
        "message": "Verification code sent",
        "challenge_id": challenge_id,
        "email": _mask_email(email),
        "expires_in": _OTP_TTL_SECONDS,
        "resend_after": _OTP_RESEND_SECONDS,
    }


def _verify_otp_challenge(cursor, challenge_id, code, purpose):
    cursor.execute(
        """
        SELECT id, email, code_hash, payload, expires_at, attempts, consumed
        FROM auth_otp_challenges WHERE id = %s AND purpose = %s
        FOR UPDATE
        """,
        (challenge_id, purpose),
    )
    challenge = cursor.fetchone()
    if challenge is None:
        return None, (jsonify({"error": "Verification code is invalid or expired."}), 400)
    if challenge["consumed"]:
        return None, (jsonify({"error": "Verification code is invalid or expired."}), 400)
    if time.time() >= float(challenge["expires_at"]):
        cursor.execute(
            "UPDATE auth_otp_challenges SET consumed = 1, payload = NULL WHERE id = %s",
            (challenge_id,),
        )
        return None, (jsonify({"error": "Verification code expired. Request a new code."}), 410)
    if challenge["attempts"] >= _OTP_MAX_ATTEMPTS:
        cursor.execute(
            "UPDATE auth_otp_challenges SET consumed = 1, payload = NULL WHERE id = %s",
            (challenge_id,),
        )
        return None, (jsonify({"error": "Too many incorrect codes. Request a new code."}), 429)
    expected = _otp_digest(challenge_id, code)
    if not hmac.compare_digest(challenge["code_hash"], expected):
        attempts = challenge["attempts"] + 1
        consumed = int(attempts >= _OTP_MAX_ATTEMPTS)
        payload = None if consumed else challenge["payload"]
        cursor.execute(
            "UPDATE auth_otp_challenges SET attempts = %s, consumed = %s, payload = %s WHERE id = %s",
            (attempts, consumed, payload, challenge_id),
        )
        return None, (jsonify({"error": "Verification code is incorrect."}), 401)
    cursor.execute(
        "UPDATE auth_otp_challenges SET consumed = 1, payload = NULL WHERE id = %s",
        (challenge_id,),
    )
    return challenge, None


def jwt_required(view):
    """Validate a bearer JWT and reject tokens invalidated by logout."""
    @wraps(view)
    def wrapped(*args, **kwargs):
        authorization = request.headers.get("Authorization", "")
        scheme, separator, token = authorization.partition(" ")
        if not separator or scheme.lower() != "bearer" or not token.strip():
            return jsonify({"error": "A bearer token is required"}), 401

        try:
            claims = jwt.decode(
                token.strip(),
                _jwt_secret(),
                algorithms=["HS256"],
                issuer="ebill-demo",
            )
            user_id = uuid.UUID(claims["sub"])
            token_version = claims["ver"]
        except (jwt.InvalidTokenError, KeyError, TypeError, ValueError, RuntimeError):
            return jsonify({"error": "Invalid or expired token"}), 401

        try:
            with transaction() as connection:
                with connection.cursor() as cursor:
                    cursor.execute(
                        "SELECT token_version FROM users WHERE id = %s",
                        (user_id,),
                    )
                    row = cursor.fetchone()
        except Exception:
            current_app.logger.exception("JWT user lookup failed")
            return jsonify({"error": "Authentication service is unavailable"}), 503

        if row is None or row["token_version"] != token_version:
            return jsonify({"error": "Invalid or expired token"}), 401

        g.user_id = user_id
        return view(*args, **kwargs)

    return wrapped


def _insert_registered_account(cursor, registration):
    user_id = uuid.uuid4()
    account_pk = uuid.uuid4()
    requested_account_id = registration["account_id"]
    account_id = requested_account_id
    for _ in range(10):
        account_id = account_id or _random_account_number()
        meter_number = _random_account_number()
        cursor.execute(
            """
            SELECT account_id, meter_number
            FROM electricity_accounts
            WHERE account_id = %s OR meter_number = %s
            LIMIT 1
            """,
            (account_id, meter_number),
        )
        collision = cursor.fetchone()
        if collision is None:
            break
        if collision["account_id"] == account_id and requested_account_id:
            return None, (jsonify({"error": "Account ID is already registered"}), 409)
        if requested_account_id:
            return None, (jsonify({"error": "Could not generate a unique meter number; retry registration"}), 503)
        account_id = ""
    else:
        return None, (jsonify({"error": "Could not generate unique account and meter numbers; retry registration"}), 503)

    cursor.execute(
        """
        INSERT INTO users (id, full_name, email, mobile_number, password_hash)
        VALUES (%s, %s, %s, %s, %s)
        """,
        (
            user_id,
            registration["full_name"],
            registration["email"],
            registration["mobile_number"],
            registration["password_hash"],
        ),
    )
    cursor.execute(
        """
        INSERT INTO electricity_accounts
            (id, user_id, account_id, consumer_name, meter_number, connection_type)
        VALUES (%s, %s, %s, %s, %s, 'domestic')
        """,
        (account_pk, user_id, account_id, registration["full_name"], meter_number),
    )
    return {
        "message": "Registration successful",
        "user_id": str(user_id),
        "account_id": account_id,
        "meter_number": meter_number,
        "sample_data": True,
        "notice": "This is demonstration data, not a record fetched from BESCOM.",
    }, None


@auth_bp.post("/register")
def register():
    body = _json_body()
    if body is None:
        return jsonify({"error": "Request body must be a JSON object"}), 400

    full_name = body.get("full_name")
    email = body.get("email")
    mobile = body.get("mobile_number", "")
    password = body.get("password")
    account_id = body.get("account_id", "")
    if mobile is None:
        mobile = ""
    if not all(isinstance(value, str) for value in (full_name, email, mobile, password, account_id)):
        return jsonify({"error": "full_name, email and password are required; optional fields must be text"}), 400

    full_name = full_name.strip()
    email = email.strip().lower()
    mobile = re.sub(r"[\s()-]", "", mobile.strip())
    if mobile.startswith("+91"):
        mobile = mobile[3:]
    account_id = account_id.strip()
    if not full_name or len(full_name) > 120:
        return jsonify({"error": "full_name must contain 1 to 120 characters"}), 400
    if not _EMAIL_RE.fullmatch(email) or len(email) > 254:
        return jsonify({"error": "A valid email address is required"}), 400
    if mobile and not re.fullmatch(r"\d{10}", mobile):
        return jsonify({"error": "mobile_number must contain 10 digits (optionally prefixed with +91)"}), 400
    if len(password) < 8 or len(password) > 128:
        return jsonify({"error": "password must contain 8 to 128 characters"}), 400
    if account_id and not _ACCOUNT_RE.fullmatch(account_id):
        return jsonify({"error": "account_id must be exactly 10 digits"}), 400

    try:
        with transaction() as connection:
            with connection.cursor() as cursor:
                cursor.execute("SELECT id FROM users WHERE email = %s", (email,))
                if cursor.fetchone():
                    return jsonify({"error": "An account with this email already exists"}), 409
    except Exception:
        current_app.logger.exception("Registration pre-check failed")
        return jsonify({"error": "Registration service is unavailable"}), 503

    registration = {
        "full_name": full_name,
        "email": email,
        "mobile_number": mobile,
        "account_id": account_id,
        "password_hash": generate_password_hash(password),
    }
    challenge = _issue_otp_challenge(email, "register", registration)
    if isinstance(challenge, tuple):
        return challenge
    return jsonify(challenge), 202


@auth_bp.post("/register/resend")
def resend_registration_otp():
    body = _json_body()
    challenge_id = body.get("challenge_id") if body else None
    if not isinstance(challenge_id, str):
        return jsonify({"error": "challenge_id is required"}), 400
    try:
        with transaction() as connection:
            with connection.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT email, payload, expires_at, consumed FROM auth_otp_challenges
                    WHERE id = %s AND purpose = 'register'
                    """,
                    (challenge_id,),
                )
                previous = cursor.fetchone()
    except Exception:
        current_app.logger.exception("Registration OTP lookup failed")
        return jsonify({"error": "Verification service is unavailable"}), 503
    if previous is None or previous["consumed"] or time.time() >= float(previous["expires_at"]):
        return jsonify({"error": "Registration challenge expired. Start registration again."}), 410
    try:
        registration = json.loads(previous["payload"])
    except (TypeError, ValueError):
        current_app.logger.exception("Registration OTP payload could not be decoded")
        return jsonify({"error": "Registration challenge is invalid"}), 503
    challenge = _issue_otp_challenge(previous["email"], "register", registration)
    if isinstance(challenge, tuple):
        return challenge
    return jsonify(challenge), 202


@auth_bp.post("/register/complete")
def complete_registration():
    body = _json_body()
    if body is None:
        return jsonify({"error": "Request body must be a JSON object"}), 400
    challenge_id = body.get("challenge_id")
    code = body.get("code")
    if not isinstance(challenge_id, str) or not isinstance(code, str) or not _OTP_RE.fullmatch(code):
        return jsonify({"error": "A valid challenge_id and six-digit code are required"}), 400

    try:
        with transaction(immediate=True) as connection:
            with connection.cursor() as cursor:
                challenge, error_response = _verify_otp_challenge(cursor, challenge_id, code, "register")
                if error_response:
                    return error_response
                registration = json.loads(challenge["payload"])
                cursor.execute("SELECT id FROM users WHERE email = %s", (registration["email"],))
                if cursor.fetchone():
                    return jsonify({"error": "An account with this email already exists"}), 409
                result, error_response = _insert_registered_account(cursor, registration)
                if error_response:
                    return error_response
    except Exception as error:
        if is_integrity_error(error):
            return jsonify({"error": "An account with this email or Account ID already exists"}), 409
        current_app.logger.exception("Registration completion failed")
        return jsonify({"error": "Registration service is unavailable"}), 503
    return jsonify(result), 201


@auth_bp.post("/login")
def login():
    body = _json_body()
    if body is None:
        return jsonify({"error": "Request body must be a JSON object"}), 400
    email = body.get("email")
    password = body.get("password")
    if not isinstance(email, str) or not isinstance(password, str):
        return jsonify({"error": "email and password are required"}), 400

    try:
        with transaction() as connection:
            with connection.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT id, password_hash, token_version
                    FROM users WHERE email = %s
                    """,
                    (email.strip().lower(),),
                )
                user = cursor.fetchone()
    except Exception:
        current_app.logger.exception("Login database operation failed")
        return jsonify({"error": "Authentication service is unavailable"}), 503

    if user is None or not check_password_hash(user["password_hash"], password):
        return jsonify({"error": "Invalid email or password"}), 401

    try:
        token = _create_token(user["id"], user["token_version"])
    except RuntimeError:
        return jsonify({"error": "Authentication is not configured"}), 503
    return jsonify({"access_token": token, "token_type": "Bearer", "expires_in": 43200}), 200


@auth_bp.post("/login/otp/start")
def login_otp_start():
    body = _json_body()
    email = body.get("email") if body else None
    if not isinstance(email, str):
        return jsonify({"error": "A valid email address is required"}), 400
    email = email.strip().lower()
    if not _EMAIL_RE.fullmatch(email) or len(email) > 254:
        return jsonify({"error": "A valid email address is required"}), 400

    try:
        with transaction() as connection:
            with connection.cursor() as cursor:
                cursor.execute("SELECT id FROM users WHERE email = %s", (email,))
                user = cursor.fetchone()
    except Exception:
        current_app.logger.exception("OTP login account lookup failed")
        return jsonify({"error": "Authentication service is unavailable"}), 503

    payload = {"user_id": str(user["id"])} if user else None
    challenge = _issue_otp_challenge(email, "login", payload, deliver=user is not None)
    if isinstance(challenge, tuple):
        return challenge
    challenge["message"] = "If the account exists, a verification code will be sent."
    return jsonify(challenge), 202


@auth_bp.post("/login/otp/resend")
def resend_login_otp():
    body = _json_body()
    challenge_id = body.get("challenge_id") if body else None
    if not isinstance(challenge_id, str):
        return jsonify({"error": "challenge_id is required"}), 400
    try:
        with transaction() as connection:
            with connection.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT email, payload, expires_at, consumed FROM auth_otp_challenges
                    WHERE id = %s AND purpose = 'login'
                    """,
                    (challenge_id,),
                )
                previous = cursor.fetchone()
    except Exception:
        current_app.logger.exception("Login OTP lookup failed")
        return jsonify({"error": "Authentication service is unavailable"}), 503
    if previous is None or previous["consumed"] or time.time() >= float(previous["expires_at"]):
        return jsonify({"error": "Login challenge expired. Start again."}), 410
    try:
        payload = json.loads(previous["payload"]) if previous["payload"] else None
    except (TypeError, ValueError):
        current_app.logger.exception("Login OTP payload could not be decoded")
        return jsonify({"error": "Login challenge is invalid"}), 503
    challenge = _issue_otp_challenge(
        previous["email"],
        "login",
        payload,
        deliver=payload is not None,
    )
    if isinstance(challenge, tuple):
        return challenge
    challenge["message"] = "If the account exists, a verification code will be sent."
    return jsonify(challenge), 202


@auth_bp.post("/login/otp/verify")
def login_otp_verify():
    body = _json_body()
    if body is None:
        return jsonify({"error": "Request body must be a JSON object"}), 400
    challenge_id = body.get("challenge_id")
    code = body.get("code")
    if not isinstance(challenge_id, str) or not isinstance(code, str) or not _OTP_RE.fullmatch(code):
        return jsonify({"error": "A valid challenge_id and six-digit code are required"}), 400

    try:
        with transaction(immediate=True) as connection:
            with connection.cursor() as cursor:
                challenge, error_response = _verify_otp_challenge(cursor, challenge_id, code, "login")
                if error_response:
                    return error_response
                payload = json.loads(challenge["payload"]) if challenge["payload"] else None
                if not payload:
                    return jsonify({"error": "Verification code is invalid or expired."}), 401
                try:
                    user_id = uuid.UUID(payload["user_id"])
                except (KeyError, TypeError, ValueError):
                    current_app.logger.exception("Login OTP challenge contains an invalid user")
                    return jsonify({"error": "Verification code is invalid or expired."}), 401
                cursor.execute(
                    "SELECT id, token_version FROM users WHERE id = %s",
                    (user_id,),
                )
                user = cursor.fetchone()
                if user is None:
                    return jsonify({"error": "Verification code is invalid or expired."}), 401
                token = _create_token(user["id"], user["token_version"])
    except RuntimeError:
        return jsonify({"error": "Authentication is not configured"}), 503
    except Exception:
        current_app.logger.exception("OTP login verification failed")
        return jsonify({"error": "Authentication service is unavailable"}), 503
    return jsonify({"access_token": token, "token_type": "Bearer", "expires_in": 43200}), 200


@auth_bp.get("/profile")
@jwt_required
def profile():
    try:
        with transaction() as connection:
            with connection.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT u.id, u.full_name, u.email, u.mobile_number, u.created_at,
                           a.account_id
                    FROM users u
                    LEFT JOIN electricity_accounts a ON a.user_id = u.id
                    WHERE u.id = %s
                    """,
                    (g.user_id,),
                )
                row = cursor.fetchone()
    except Exception:
        current_app.logger.exception("Profile database operation failed")
        return jsonify({"error": "Profile service is unavailable"}), 503
    if row is None:
        return jsonify({"error": "User not found"}), 404
    return jsonify({
        "user_id": str(row["id"]),
        "full_name": row["full_name"],
        "email": row["email"],
        "mobile_number": row["mobile_number"],
        "account_id": row["account_id"],
        "created_at": row["created_at"].isoformat(),
    }), 200


@auth_bp.post("/logout")
@jwt_required
def logout():
    try:
        with transaction() as connection:
            with connection.cursor() as cursor:
                cursor.execute(
                    """
                    UPDATE users
                    SET token_version = token_version + 1, updated_at = NOW()
                    WHERE id = %s
                    """,
                    (g.user_id,),
                )
    except Exception:
        current_app.logger.exception("Logout database operation failed")
        return jsonify({"error": "Logout service is unavailable"}), 503
    return jsonify({"message": "Logged out; all existing access tokens are invalidated"}), 200
