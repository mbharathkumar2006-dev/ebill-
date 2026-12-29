import os
from pathlib import Path
from urllib.parse import urlparse

from flask import Flask, jsonify, request, send_from_directory

try:
    from .auth import auth_bp
    from .billing import billing_bp
    from .database import database_backend, init_db, transaction
except ImportError:
    from auth import auth_bp
    from billing import billing_bp
    from database import database_backend, init_db, transaction


FRONTEND_DIR = Path(__file__).resolve().parent.parent


def create_app():
    app = Flask(__name__)
    app.config["JSON_SORT_KEYS"] = False
    init_db()
    app.register_blueprint(auth_bp, url_prefix="/api")
    app.register_blueprint(billing_bp, url_prefix="/api")

    @app.after_request
    def allow_local_frontend(response):
        origin = request.headers.get("Origin")
        allowed_origins = {
            value.strip().rstrip("/")
            for value in os.getenv("EBILL_CORS_ORIGINS", "").split(",")
            if value.strip()
        }
        parsed_origin = urlparse(origin) if origin else None
        is_local_frontend = (
            parsed_origin is not None
            and parsed_origin.scheme == "http"
            and parsed_origin.hostname in ("localhost", "127.0.0.1")
            and parsed_origin.port is not None
            and (5500 <= parsed_origin.port <= 5599 or parsed_origin.port == 8080)
        )
        is_vercel_frontend = (
            parsed_origin is not None
            and parsed_origin.scheme == "https"
            and parsed_origin.hostname is not None
            and (parsed_origin.hostname == "ebill-seven.vercel.app"
                 or parsed_origin.hostname.endswith(".vercel.app"))
        )
        if origin and (
            origin.rstrip("/") in allowed_origins
            or is_local_frontend
            or is_vercel_frontend
        ):
            response.headers["Access-Control-Allow-Origin"] = origin
            response.headers["Access-Control-Allow-Headers"] = "Authorization, Content-Type"
            response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
            response.headers["Vary"] = "Origin"
        return response

    @app.get("/")
    def index():
        return send_from_directory(FRONTEND_DIR, "index.html")

    @app.get("/<path:asset_path>")
    def frontend_asset(asset_path):
        return send_from_directory(FRONTEND_DIR, asset_path)

    @app.get("/api")
    def api_info():
        return jsonify({
            "name": "eBill - BESCOM Electricity Billing Portal API",
            "description": (
                "The eBill website and its JSON API are served from one origin for "
                "local and public-port access, including the 30-second demo payment simulation."
            ),
            "demo_notice": (
                "Account and tariff details are demonstration data, not fetched from BESCOM. "
                "Demo payments do not transfer real money and are not processed by a payment provider."
            ),
            "authentication": "Protected routes require Authorization: Bearer <access_token>.",
            "otp_delivery": (
                "Email OTP defaults to Gmail SMTP on port 587. Configure OTP_SMTP_USERNAME and "
                "OTP_SMTP_PASSWORD; OTP_SMTP_PORT defaults to 587. OTP_FROM_EMAIL defaults to "
                "OTP_SMTP_USERNAME. SMTP SSL or STARTTLS is required."
            ),
            "database": "DATABASE_URL PostgreSQL when configured; otherwise the local SQLite demonstration database.",
            "endpoints": [
                {"method": "GET", "path": "/api/health", "description": "Check API and database connectivity."},
                {"method": "POST", "path": "/api/register", "description": "Start registration and email a verification code; no account is created yet."},
                {"method": "POST", "path": "/api/register/resend", "description": "Resend an active registration verification code."},
                {"method": "POST", "path": "/api/register/complete", "description": "Verify the code and create the account."},
                {"method": "POST", "path": "/api/login", "description": "Log in and receive an access token."},
                {"method": "POST", "path": "/api/login/otp/start", "description": "Request an optional email OTP for sign-in."},
                {"method": "POST", "path": "/api/login/otp/resend", "description": "Resend an active sign-in code."},
                {"method": "POST", "path": "/api/login/otp/verify", "description": "Verify a sign-in code and receive an access token."},
                {"method": "GET", "path": "/api/profile", "description": "Get the signed-in user's profile."},
                {"method": "POST", "path": "/api/logout", "description": "Invalidate the signed-in user's access tokens."},
                {"method": "GET", "path": "/api/account", "description": "Get the signed-in user's sample electricity account."},
                {"method": "POST", "path": "/api/readings", "description": "Submit a current meter reading."},
                {"method": "POST", "path": "/api/generate-bill", "description": "Generate a bill for the latest reading."},
                {"method": "GET", "path": "/api/bills", "description": "List the signed-in user's bills."},
                {"method": "GET", "path": "/api/bills/<bill_id>", "description": "Get one of the signed-in user's bills."},
                {"method": "GET", "path": "/api/payment/config", "description": "Get demo payment simulation settings."},
                {"method": "POST", "path": "/api/payment/create", "description": "Create a customer-owned demo payment and non-payment QR."},
                {"method": "POST", "path": "/api/payment/confirm", "description": "Start the server-timed 30-second demo payment."},
                {"method": "POST", "path": "/api/payment/status/<payment_reference>", "description": "Read or finalize an expired simulated payment."},
                {"method": "GET", "path": "/api/payment/receipt/<payment_reference>", "description": "Download a paid demo receipt as PDF."},
                {"method": "GET", "path": "/api/payment/history", "description": "List the signed-in user's simulated payments."},
            ],
        }), 200

    @app.get("/api/health")
    def health():
        try:
            with transaction() as connection:
                with connection.cursor() as cursor:
                    cursor.execute("SELECT 1")
                    cursor.fetchone()
            return jsonify({
                "status": "ok",
                "database": "connected",
                "database_backend": database_backend(),
            }), 200
        except Exception:
            app.logger.exception("Database health check failed")
            return jsonify({"error": "Database is unavailable"}), 503

    @app.errorhandler(404)
    def not_found(_error):
        return jsonify({"error": "Not found"}), 404

    @app.errorhandler(405)
    def method_not_allowed(_error):
        return jsonify({"error": "Method not allowed"}), 405

    @app.errorhandler(500)
    def internal_error(_error):
        return jsonify({"error": "Internal server error"}), 500

    return app


app = create_app()


if __name__ == "__main__":
    if not os.getenv("JWT_SECRET"):
        raise RuntimeError("Set JWT_SECRET to a long, random secret before starting the server.")
    app.run(
        host=os.getenv("HOST", "127.0.0.1"),
        port=int(os.getenv("PORT", "8080")),
        debug=False,
    )
