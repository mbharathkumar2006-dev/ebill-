import os
import re
import sqlite3
import uuid
from contextlib import contextmanager
from datetime import datetime
from decimal import Decimal
from pathlib import Path


_DB_PATH = Path(os.getenv("EBILL_DB_PATH", Path(__file__).with_name("ebill.db")))


def _convert_datetime(value):
    return datetime.fromisoformat(value.decode("utf-8"))


def _convert_decimal(value):
    return Decimal(value.decode("utf-8"))


def database_backend():
    return "postgresql" if os.getenv("DATABASE_URL", "").strip() else "sqlite"


sqlite3.register_adapter(uuid.UUID, str)
sqlite3.register_adapter(Decimal, str)
sqlite3.register_converter("TIMESTAMPTZ", _convert_datetime)
sqlite3.register_converter("DECIMAL_TEXT", _convert_decimal)


class _SQLiteCursor(sqlite3.Cursor):
    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        self.close()

    def execute(self, sql, parameters=()):
        sql = re.sub(r"%s", "?", sql)
        sql = re.sub(r"\s+FOR UPDATE(?:\s+OF\s+[\w,\s]+)?", "", sql, flags=re.IGNORECASE)
        sql = re.sub(r"\b([A-Za-z_]\w*)::text\b", r"CAST(\1 AS TEXT)", sql, flags=re.IGNORECASE)
        return super().execute(sql, tuple(parameters))


class _SQLiteConnection(sqlite3.Connection):
    def cursor(self, factory=None):
        return super().cursor(factory or _SQLiteCursor)

    def execute(self, sql, parameters=()):
        return self.cursor().execute(sql, parameters)

    def __exit__(self, exc_type, exc_value, traceback):
        try:
            return super().__exit__(exc_type, exc_value, traceback)
        finally:
            self.close()


def get_connection():
    """Open the configured Supabase PostgreSQL database or local SQLite database."""
    database_url = os.getenv("DATABASE_URL", "").strip()
    if database_url:
        if not database_url.startswith(("postgres://", "postgresql://")):
            raise RuntimeError("DATABASE_URL must use a PostgreSQL connection URL")
        try:
            import psycopg2
            from psycopg2.extras import RealDictCursor, register_uuid
        except ImportError as error:
            raise RuntimeError("psycopg2 is required when DATABASE_URL is configured") from error
        connection = psycopg2.connect(
            database_url,
            connect_timeout=10,
            cursor_factory=RealDictCursor,
            sslmode="require",
        )
        register_uuid(conn_or_curs=connection)
        return connection

    _DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(
        str(_DB_PATH),
        timeout=10,
        detect_types=sqlite3.PARSE_DECLTYPES,
        factory=_SQLiteConnection,
    )
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    connection.execute("PRAGMA busy_timeout = 10000")
    connection.create_function("NOW", 0, lambda: datetime.utcnow().isoformat(timespec="microseconds"))
    return connection


@contextmanager
def transaction(immediate=False):
    """Commit database changes atomically and roll back if an operation fails."""
    connection = get_connection()
    try:
        if immediate and database_backend() == "sqlite":
            connection.execute("BEGIN IMMEDIATE")
        yield connection
        connection.commit()
    except Exception:
        connection.rollback()
        raise
    finally:
        connection.close()


def init_db():
    """Create the eBill tables and indexes in the local database file."""
    schema = """
    CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        full_name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        mobile_number TEXT NOT NULL DEFAULT '',
        password_hash TEXT NOT NULL,
        token_version INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%f+00:00', 'now')),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%f+00:00', 'now'))
    );

    CREATE TABLE IF NOT EXISTS auth_otp_challenges (
        id TEXT PRIMARY KEY,
        purpose TEXT NOT NULL CHECK (purpose IN ('register', 'login')),
        email TEXT NOT NULL,
        request_ip TEXT NOT NULL,
        code_hash TEXT NOT NULL,
        payload TEXT,
        expires_at DOUBLE PRECISION NOT NULL,
        created_at DOUBLE PRECISION NOT NULL,
        attempts INTEGER NOT NULL DEFAULT 0,
        consumed SMALLINT NOT NULL DEFAULT 0 CHECK (consumed IN (0, 1))
    );
    CREATE INDEX IF NOT EXISTS auth_otp_email_created_idx
        ON auth_otp_challenges(email, purpose, created_at DESC);
    CREATE UNIQUE INDEX IF NOT EXISTS auth_otp_one_active_idx
        ON auth_otp_challenges(email, purpose) WHERE consumed = 0;

    CREATE TABLE IF NOT EXISTS electricity_accounts (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
        account_id TEXT NOT NULL UNIQUE
            CHECK (length(account_id) = 10 AND account_id NOT GLOB '*[^0-9]*'),
        consumer_name TEXT NOT NULL,
        meter_number TEXT NOT NULL UNIQUE,
        connection_type TEXT NOT NULL DEFAULT 'domestic'
            CHECK (connection_type IN ('domestic', 'commercial')),
        previous_reading DECIMAL_TEXT NOT NULL DEFAULT '1000.00',
        previous_dues DECIMAL_TEXT NOT NULL DEFAULT '0.00',
        sample_data INTEGER NOT NULL DEFAULT 1 CHECK (sample_data IN (0, 1)),
        created_at TIMESTAMPTZ NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%f+00:00', 'now')),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%f+00:00', 'now')),
        UNIQUE (user_id, account_id)
    );

    CREATE TABLE IF NOT EXISTS meter_readings (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        account_id TEXT NOT NULL,
        idempotency_key TEXT,
        previous_reading DECIMAL_TEXT NOT NULL,
        current_reading DECIMAL_TEXT NOT NULL,
        units_consumed DECIMAL_TEXT NOT NULL
            CHECK (CAST(units_consumed AS REAL) >= 0),
        created_at TIMESTAMPTZ NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%f+00:00', 'now')),
        FOREIGN KEY (user_id, account_id)
            REFERENCES electricity_accounts(user_id, account_id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS electricity_bills (
        id TEXT PRIMARY KEY,
        bill_number TEXT NOT NULL UNIQUE,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        account_id TEXT NOT NULL,
        reading_id TEXT NOT NULL UNIQUE REFERENCES meter_readings(id),
        units_consumed DECIMAL_TEXT NOT NULL,
        energy_charges DECIMAL_TEXT NOT NULL,
        fixed_charges DECIMAL_TEXT NOT NULL,
        additional_charges DECIMAL_TEXT NOT NULL,
        taxes DECIMAL_TEXT NOT NULL,
        previous_dues DECIMAL_TEXT NOT NULL,
        total_amount DECIMAL_TEXT NOT NULL,
        payment_status TEXT NOT NULL DEFAULT 'UNPAID'
            CHECK (payment_status IN ('UNPAID', 'PAID')),
        paid_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%f+00:00', 'now')),
        FOREIGN KEY (user_id, account_id)
            REFERENCES electricity_accounts(user_id, account_id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS payments (
        id TEXT PRIMARY KEY,
        payment_reference TEXT NOT NULL UNIQUE,
        bill_id TEXT NOT NULL REFERENCES electricity_bills(id) ON DELETE CASCADE,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        amount DECIMAL_TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'PENDING'
            CHECK (status IN ('PENDING', 'SUCCESS', 'FAILED', 'CANCELLED')),
        transaction_id TEXT UNIQUE,
        processing_started_at TIMESTAMPTZ,
        confirm_after TIMESTAMPTZ,
        confirmed_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%f+00:00', 'now'))
    );

    CREATE INDEX IF NOT EXISTS meter_readings_user_created_idx
        ON meter_readings(user_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS electricity_bills_user_created_idx
        ON electricity_bills(user_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS payments_user_created_idx
        ON payments(user_id, created_at DESC);
    """
    if database_backend() == "postgresql":
        postgres_schema = """
        CREATE TABLE IF NOT EXISTS users (
            id UUID PRIMARY KEY,
            full_name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            mobile_number TEXT NOT NULL DEFAULT '',
            password_hash TEXT NOT NULL,
            token_version INTEGER NOT NULL DEFAULT 0,
            created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS auth_otp_challenges (
            id TEXT PRIMARY KEY,
            purpose TEXT NOT NULL CHECK (purpose IN ('register', 'login')),
            email TEXT NOT NULL,
            request_ip TEXT NOT NULL,
            code_hash TEXT NOT NULL,
            payload TEXT,
            expires_at DOUBLE PRECISION NOT NULL,
            created_at DOUBLE PRECISION NOT NULL,
            attempts INTEGER NOT NULL DEFAULT 0,
            consumed SMALLINT NOT NULL DEFAULT 0 CHECK (consumed IN (0, 1))
        );
        CREATE INDEX IF NOT EXISTS auth_otp_email_created_idx
            ON auth_otp_challenges(email, purpose, created_at DESC);
        CREATE UNIQUE INDEX IF NOT EXISTS auth_otp_one_active_idx
            ON auth_otp_challenges(email, purpose) WHERE consumed = 0;
        CREATE TABLE IF NOT EXISTS electricity_accounts (
            id UUID PRIMARY KEY,
            user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
            account_id TEXT NOT NULL UNIQUE
                CHECK (length(account_id) = 10 AND account_id !~ '[^0-9]'),
            consumer_name TEXT NOT NULL,
            meter_number TEXT NOT NULL UNIQUE,
            connection_type TEXT NOT NULL DEFAULT 'domestic'
                CHECK (connection_type IN ('domestic', 'commercial')),
            previous_reading NUMERIC(12, 2) NOT NULL DEFAULT 1000.00
                CHECK (previous_reading >= 0),
            previous_dues NUMERIC(12, 2) NOT NULL DEFAULT 0.00
                CHECK (previous_dues >= 0),
            sample_data BOOLEAN NOT NULL DEFAULT TRUE,
            created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
            UNIQUE (user_id, account_id)
        );
        CREATE TABLE IF NOT EXISTS meter_readings (
            id UUID PRIMARY KEY,
            user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            account_id TEXT NOT NULL,
            idempotency_key TEXT,
            previous_reading NUMERIC(12, 2) NOT NULL CHECK (previous_reading >= 0),
            current_reading NUMERIC(12, 2) NOT NULL CHECK (current_reading >= 0),
            units_consumed NUMERIC(12, 2) NOT NULL CHECK (units_consumed >= 0),
            created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id, account_id)
                REFERENCES electricity_accounts(user_id, account_id) ON DELETE CASCADE
        );
        ALTER TABLE meter_readings
            ADD COLUMN IF NOT EXISTS idempotency_key TEXT;
        CREATE UNIQUE INDEX IF NOT EXISTS meter_readings_idempotency_idx
            ON meter_readings(user_id, idempotency_key)
            WHERE idempotency_key IS NOT NULL;
        CREATE INDEX IF NOT EXISTS meter_readings_user_created_idx
            ON meter_readings(user_id, created_at DESC);
        CREATE TABLE IF NOT EXISTS electricity_bills (
            id UUID PRIMARY KEY,
            bill_number TEXT NOT NULL UNIQUE,
            user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            account_id TEXT NOT NULL,
            reading_id UUID NOT NULL UNIQUE REFERENCES meter_readings(id),
            units_consumed NUMERIC(12, 2) NOT NULL,
            energy_charges NUMERIC(12, 2) NOT NULL,
            fixed_charges NUMERIC(12, 2) NOT NULL,
            additional_charges NUMERIC(12, 2) NOT NULL,
            taxes NUMERIC(12, 2) NOT NULL,
            previous_dues NUMERIC(12, 2) NOT NULL,
            total_amount NUMERIC(12, 2) NOT NULL,
            payment_status TEXT NOT NULL DEFAULT 'UNPAID'
                CHECK (payment_status IN ('UNPAID', 'PAID')),
            paid_at TIMESTAMPTZ,
            created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id, account_id)
                REFERENCES electricity_accounts(user_id, account_id) ON DELETE CASCADE
        );
        CREATE INDEX IF NOT EXISTS electricity_bills_user_created_idx
            ON electricity_bills(user_id, created_at DESC);
        CREATE TABLE IF NOT EXISTS payments (
            id UUID PRIMARY KEY,
            payment_reference TEXT NOT NULL UNIQUE,
            bill_id UUID NOT NULL REFERENCES electricity_bills(id) ON DELETE CASCADE,
            user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            amount NUMERIC(12, 2) NOT NULL,
            status TEXT NOT NULL DEFAULT 'PENDING'
                CHECK (status IN ('PENDING', 'SUCCESS', 'FAILED', 'CANCELLED')),
            transaction_id TEXT UNIQUE,
            processing_started_at TIMESTAMPTZ,
            confirm_after TIMESTAMPTZ,
            confirmed_at TIMESTAMPTZ,
            created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
        );
        ALTER TABLE payments
            ADD COLUMN IF NOT EXISTS processing_started_at TIMESTAMPTZ;
        ALTER TABLE payments
            ADD COLUMN IF NOT EXISTS confirm_after TIMESTAMPTZ;
        CREATE INDEX IF NOT EXISTS payments_user_created_idx
            ON payments(user_id, created_at DESC);
        """
        connection = get_connection()
        try:
            with connection.cursor() as cursor:
                for statement in postgres_schema.split(";"):
                    if statement.strip():
                        cursor.execute(statement)
                cursor.execute(
                    "ALTER TABLE auth_otp_challenges ADD COLUMN IF NOT EXISTS request_ip TEXT NOT NULL DEFAULT 'unknown'"
                )
                cursor.execute(
                    "CREATE INDEX IF NOT EXISTS auth_otp_ip_created_idx ON auth_otp_challenges(request_ip, created_at DESC)"
                )
            connection.commit()
        except Exception:
            connection.rollback()
            raise
        finally:
            connection.close()
        return

    connection = get_connection()
    try:
        connection.executescript(schema)
        otp_columns = {
            row["name"]
            for row in connection.execute("PRAGMA table_info(auth_otp_challenges)").fetchall()
        }
        if "request_ip" not in otp_columns:
            connection.execute(
                "ALTER TABLE auth_otp_challenges ADD COLUMN request_ip TEXT NOT NULL DEFAULT 'unknown'"
            )
        connection.execute(
            "CREATE INDEX IF NOT EXISTS auth_otp_ip_created_idx ON auth_otp_challenges(request_ip, created_at DESC)"
        )
        columns = {
            row["name"]
            for row in connection.execute("PRAGMA table_info(meter_readings)").fetchall()
        }
        if "idempotency_key" not in columns:
            connection.execute("ALTER TABLE meter_readings ADD COLUMN idempotency_key TEXT")
        payment_columns = {
            row["name"]
            for row in connection.execute("PRAGMA table_info(payments)").fetchall()
        }
        if "processing_started_at" not in payment_columns:
            connection.execute("ALTER TABLE payments ADD COLUMN processing_started_at TIMESTAMPTZ")
        if "confirm_after" not in payment_columns:
            connection.execute("ALTER TABLE payments ADD COLUMN confirm_after TIMESTAMPTZ")
        connection.execute(
            """
            CREATE UNIQUE INDEX IF NOT EXISTS meter_readings_idempotency_idx
            ON meter_readings(user_id, idempotency_key)
            WHERE idempotency_key IS NOT NULL
            """
        )
        connection.commit()
    finally:
        connection.close()


def is_integrity_error(error):
    if isinstance(error, sqlite3.IntegrityError):
        return True
    if database_backend() == "postgresql":
        try:
            import psycopg2
        except ImportError:
            return False
        return isinstance(error, psycopg2.IntegrityError)
    return False
