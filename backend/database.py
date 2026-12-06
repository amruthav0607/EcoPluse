
import sqlite3
import os
from werkzeug.security import generate_password_hash

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATABASE_PATH = os.path.join(BASE_DIR, "ecopulse.db")

DEMO_USERNAME = "EcoPulse Demo"
DEMO_EMAIL = "demo@ecopulse.com"
DEMO_PASSWORD = "EcoPulseDemo123!"

ADMIN_USERNAME = "EcoPulse Admin"
ADMIN_EMAIL = os.getenv("ADMIN_EMAIL", "admin@ecopulse.com")
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "EcoPulseAdmin123!")


def get_db_connection():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


def initialize_database():
    connection = get_db_connection()
    cursor = connection.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # Add role to an existing users table if it is missing
    columns = [row["name"] for row in
               cursor.execute("PRAGMA table_info(users)").fetchall()]

    if "role" not in columns:
        cursor.execute(
            "ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'user'"
        )

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS monitoring_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            module TEXT NOT NULL,
            city TEXT,
            state TEXT,
            data_json TEXT,
            recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS login_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            login_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            ip_address TEXT,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    """)

    cursor.execute("""
        CREATE INDEX IF NOT EXISTS idx_history_user
        ON monitoring_history(user_id)
    """)

    cursor.execute("""
        CREATE INDEX IF NOT EXISTS idx_login_user
        ON login_history(user_id)
    """)

    # Create demo account if it does not exist
    cursor.execute("SELECT id FROM users WHERE email = ?", (DEMO_EMAIL,))
    if not cursor.fetchone():
        cursor.execute("""
            INSERT INTO users (username, email, password_hash, role)
            VALUES (?, ?, ?, 'user')
        """, (DEMO_USERNAME, DEMO_EMAIL,
              generate_password_hash(DEMO_PASSWORD)))

    # Create admin account if it does not exist
    cursor.execute("SELECT id FROM users WHERE email = ?", (ADMIN_EMAIL,))
    if not cursor.fetchone():
        cursor.execute("""
            INSERT INTO users (username, email, password_hash, role)
            VALUES (?, ?, ?, 'admin')
        """, (ADMIN_USERNAME, ADMIN_EMAIL,
              generate_password_hash(ADMIN_PASSWORD)))
    else:
        cursor.execute(
            "UPDATE users SET role = 'admin' WHERE email = ?",
            (ADMIN_EMAIL,)
        )

    connection.commit()
    connection.close()
