from __future__ import annotations

from datetime import datetime, timedelta
import hashlib
from pathlib import Path
import sqlite3
import uuid

# Define database path
DB_DIR = Path(__file__).resolve().parent.parent / "data"
DB_DIR.mkdir(parents=True, exist_ok=True)
DB_PATH = DB_DIR / "smart_doc.db"


class AuthService:
    def __init__(self) -> None:
        self._init_db()

    def _get_connection(self) -> sqlite3.Connection:
        conn = sqlite3.connect(str(DB_PATH))
        conn.row_factory = sqlite3.Row
        return conn

    def _init_db(self) -> None:
        with self._get_connection() as conn:
            cursor = conn.cursor()
            
            # Create users table
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS users (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    username TEXT UNIQUE NOT NULL,
                    password_hash TEXT NOT NULL,
                    role TEXT NOT NULL
                )
            """)

            # Create sessions table
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS sessions (
                    token TEXT PRIMARY KEY,
                    user_id INTEGER NOT NULL,
                    expires_at TEXT NOT NULL,
                    FOREIGN KEY (user_id) REFERENCES users (id)
                )
            """)

            # Create logins table
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS logins (
                    user_id INTEGER NOT NULL,
                    login_date TEXT NOT NULL,
                    PRIMARY KEY (user_id, login_date),
                    FOREIGN KEY (user_id) REFERENCES users (id)
                )
            """)

            # Create usage table
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS usage (
                    user_id INTEGER NOT NULL,
                    usage_date TEXT NOT NULL,
                    count INTEGER DEFAULT 0,
                    PRIMARY KEY (user_id, usage_date),
                    FOREIGN KEY (user_id) REFERENCES users (id)
                )
            """)
            conn.commit()

        # Seed default admin user
        self._seed_admin()

    def _hash_password(self, password: str) -> str:
        return hashlib.sha256(password.encode("utf-8")).hexdigest()

    def _seed_admin(self) -> None:
        admin_pass = self._hash_password("admin123")
        with self._get_connection() as conn:
            cursor = conn.cursor()
            try:
                cursor.execute(
                    "INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)",
                    ("admin", admin_pass, "admin")
                )
                conn.commit()
            except sqlite3.IntegrityError:
                # Admin already exists
                pass

    def verify_user(self, username: str, password: str) -> dict:
        pw_hash = self._hash_password(password)
        with self._get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM users WHERE username = ?", (username,))
            user = cursor.fetchone()

            if user:
                if user["password_hash"] != pw_hash:
                    raise ValueError("Invalid credentials")
                return dict(user)
            else:
                # Auto-register non-admin users
                if username.lower() == "admin":
                    raise ValueError("Invalid administrator credentials")
                
                cursor.execute(
                    "INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)",
                    (username, pw_hash, "user")
                )
                conn.commit()
                
                cursor.execute("SELECT * FROM users WHERE id = last_insert_rowid()")
                new_user = cursor.fetchone()
                return dict(new_user)

    def check_daily_login_limit(self, user_id: int, role: str) -> bool:
        if role == "admin":
            return True

        today = datetime.now().strftime("%Y-%m-%d")
        with self._get_connection() as conn:
            cursor = conn.cursor()
            
            # Count unique normal users who have logged in today
            cursor.execute(
                """
                SELECT COUNT(DISTINCT logins.user_id) 
                FROM logins 
                JOIN users ON logins.user_id = users.id 
                WHERE logins.login_date = ? AND users.role != 'admin'
                """,
                (today,)
            )
            count = cursor.fetchone()[0]

            # Check if this user has already logged in today
            cursor.execute(
                "SELECT 1 FROM logins WHERE user_id = ? AND login_date = ?",
                (user_id, today)
            )
            already_logged_in = cursor.fetchone() is not None

            if count >= 5 and not already_logged_in:
                return False
            return True

    def track_login(self, user_id: int) -> None:
        today = datetime.now().strftime("%Y-%m-%d")
        with self._get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute(
                "INSERT OR IGNORE INTO logins (user_id, login_date) VALUES (?, ?)",
                (user_id, today)
            )
            conn.commit()

    def create_session(self, user_id: int) -> str:
        token = uuid.uuid4().hex
        expires_at = (datetime.now() + timedelta(hours=24)).isoformat()
        with self._get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute(
                "INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)",
                (token, user_id, expires_at)
            )
            conn.commit()
        return token

    def get_user_by_token(self, token: str) -> dict | None:
        now = datetime.now().isoformat()
        with self._get_connection() as conn:
            cursor = conn.cursor()
            
            # Fetch active, non-expired session user
            cursor.execute(
                """
                SELECT users.* 
                FROM sessions 
                JOIN users ON sessions.user_id = users.id 
                WHERE sessions.token = ? AND sessions.expires_at > ?
                """,
                (token, now)
            )
            user = cursor.fetchone()
            return dict(user) if user else None

    def check_and_increment_usage(self, user_id: int, role: str) -> bool:
        if role == "admin":
            return True

        today = datetime.now().strftime("%Y-%m-%d")
        with self._get_connection() as conn:
            cursor = conn.cursor()
            
            # Check current usage
            cursor.execute(
                "SELECT count FROM usage WHERE user_id = ? AND usage_date = ?",
                (user_id, today)
            )
            row = cursor.fetchone()
            current_count = row["count"] if row else 0

            if current_count >= 2:
                return False

            # Increment usage
            if row:
                cursor.execute(
                    "UPDATE usage SET count = count + 1 WHERE user_id = ? AND usage_date = ?",
                    (user_id, today)
                )
            else:
                cursor.execute(
                    "INSERT INTO usage (user_id, usage_date, count) VALUES (?, ?, 1)",
                    (user_id, today)
                )
            conn.commit()
            return True


auth_service = AuthService()
