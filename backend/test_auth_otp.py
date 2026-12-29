import os
import secrets
import sys
import tempfile
import unittest
import uuid
from pathlib import Path
from unittest.mock import patch


BACKEND_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(BACKEND_DIR))
_TEST_DATABASE_DIR = tempfile.TemporaryDirectory(prefix="ebill-auth-otp-")
os.environ["EBILL_DB_PATH"] = str(Path(_TEST_DATABASE_DIR.name) / "auth-test.db")
os.environ.setdefault("JWT_SECRET", secrets.token_hex(32))
os.environ.setdefault("OTP_SMTP_HOST", "smtp.example.test")
os.environ.setdefault("OTP_FROM_EMAIL", "noreply@example.test")

import app as app_module
import auth as auth_module
from database import transaction


class AuthOtpTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        app_module.app.config.update(TESTING=True)

    def setUp(self):
        with transaction(immediate=True) as connection:
            with connection.cursor() as cursor:
                cursor.execute("DELETE FROM payments")
                cursor.execute("DELETE FROM electricity_bills")
                cursor.execute("DELETE FROM meter_readings")
                cursor.execute("DELETE FROM electricity_accounts")
                cursor.execute("DELETE FROM users")
                cursor.execute("DELETE FROM auth_otp_challenges")
        self.client = app_module.app.test_client()
        self.email = f"otp-{uuid.uuid4().hex}@example.test"
        self.password = "CorrectHorseBattery9"
        self.registration = {
            "full_name": "OTP Test User",
            "email": self.email,
            "mobile_number": "9876543210",
            "account_id": "",
            "password": self.password,
        }
        self.delivery = patch("auth._send_otp_email")
        self.send_email = self.delivery.start()
        self.addCleanup(self.delivery.stop)

    def _count_users(self):
        with transaction() as connection:
            with connection.cursor() as cursor:
                cursor.execute("SELECT COUNT(*) AS count FROM users")
                return cursor.fetchone()["count"]

    def test_gmail_smtp_uses_only_port_email_and_password_settings(self):
        settings = {
            "OTP_SMTP_PORT": "587",
            "OTP_SMTP_USERNAME": "knowebill9242@gmail.com",
            "OTP_SMTP_PASSWORD": "test-app-password",
        }
        with patch.dict(os.environ, settings, clear=True):
            smtp_settings = auth_module._smtp_settings()

        self.assertEqual(
            smtp_settings,
            (
                "smtp.gmail.com",
                587,
                "knowebill9242@gmail.com",
                "knowebill9242@gmail.com",
                "test-app-password",
                False,
                True,
            ),
        )

    def test_smtp_settings_support_existing_smtp_email_aliases(self):
        settings = {
            "SMTP_PORT": "587",
            "SMTP_EMAIL": "sender@example.test",
            "SMTP_PASSWORD": "test app password",
        }
        with patch.dict(os.environ, settings, clear=True):
            smtp_settings = auth_module._smtp_settings()

        self.assertEqual(
            smtp_settings,
            (
                "smtp.gmail.com",
                587,
                "sender@example.test",
                "sender@example.test",
                "testapppassword",
                False,
                True,
            ),
        )

    def _register(self):
        response = self.client.post("/api/register", json=self.registration)
        self.assertEqual(response.status_code, 202, response.get_json())
        return response.get_json(), self.send_email.call_args.args[2]

    def test_registration_creates_account_only_after_valid_otp_submission(self):
        challenge, code = self._register()
        self.assertNotIn("code", challenge)
        self.assertEqual(self._count_users(), 0)

        pending = self.client.post(
            "/api/register/complete",
            json={"challenge_id": challenge["challenge_id"], "code": "000000" if code != "000000" else "000001"},
        )
        self.assertEqual(pending.status_code, 401)
        self.assertEqual(self._count_users(), 0)

        completed = self.client.post(
            "/api/register/complete",
            json={"challenge_id": challenge["challenge_id"], "code": code},
        )
        self.assertEqual(completed.status_code, 201, completed.get_json())
        self.assertEqual(self._count_users(), 1)

        replay = self.client.post(
            "/api/register/complete",
            json={"challenge_id": challenge["challenge_id"], "code": code},
        )
        self.assertEqual(replay.status_code, 400)

    def test_registration_accepts_an_empty_mobile_number(self):
        registration = {**self.registration, "mobile_number": ""}
        response = self.client.post("/api/register", json=registration)

        self.assertEqual(response.status_code, 202, response.get_json())

    def test_lower_meter_reading_is_rejected(self):
        challenge, code = self._register()
        completed = self.client.post(
            "/api/register/complete",
            json={"challenge_id": challenge["challenge_id"], "code": code},
        )
        self.assertEqual(completed.status_code, 201, completed.get_json())
        login = self.client.post(
            "/api/login",
            json={"email": self.email, "password": self.password},
        )
        token = login.get_json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        rejected = self.client.post(
            "/api/readings",
            json={"current_reading": 25},
            headers=headers,
        )
        self.assertEqual(rejected.status_code, 400)

    def test_password_login_and_optional_otp_login_both_work(self):
        challenge, code = self._register()
        completed = self.client.post(
            "/api/register/complete",
            json={"challenge_id": challenge["challenge_id"], "code": code},
        )
        self.assertEqual(completed.status_code, 201, completed.get_json())

        password_login = self.client.post(
            "/api/login",
            json={"email": self.email, "password": self.password},
        )
        self.assertEqual(password_login.status_code, 200, password_login.get_json())

        otp_start = self.client.post("/api/login/otp/start", json={"email": self.email})
        self.assertEqual(otp_start.status_code, 202, otp_start.get_json())
        otp_code = self.send_email.call_args.args[2]
        otp_login = self.client.post(
            "/api/login/otp/verify",
            json={"challenge_id": otp_start.get_json()["challenge_id"], "code": otp_code},
        )
        self.assertEqual(otp_login.status_code, 200, otp_login.get_json())

        replay = self.client.post(
            "/api/login/otp/verify",
            json={"challenge_id": otp_start.get_json()["challenge_id"], "code": otp_code},
        )
        self.assertEqual(replay.status_code, 400)

    def test_otp_delivery_is_rate_limited(self):
        challenge, _ = self._register()
        response = self.client.post(
            "/api/register/resend",
            json={"challenge_id": challenge["challenge_id"]},
        )
        self.assertEqual(response.status_code, 429)
        self.assertGreater(response.get_json()["retry_after"], 0)

    def test_unknown_email_otp_login_does_not_disclose_account_existence(self):
        response = self.client.post(
            "/api/login/otp/start",
            json={"email": f"unknown-{uuid.uuid4().hex}@example.test"},
        )
        self.assertEqual(response.status_code, 202)
        self.assertIn("If the account exists", response.get_json()["message"])
        self.send_email.assert_not_called()


if __name__ == "__main__":
    unittest.main()
