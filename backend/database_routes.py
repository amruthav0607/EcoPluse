
from flask import Blueprint, jsonify, request, session
from werkzeug.security import generate_password_hash, check_password_hash
from functools import wraps
import json

from database import (
    get_db_connection,
    DEMO_EMAIL,
    DEMO_PASSWORD
)

database_routes = Blueprint("database_routes", __name__)


# -----------------------------------------------
# AUTHENTICATION DECORATORS
# -----------------------------------------------

def login_required(function):
    @wraps(function)
    def wrapper(*args, **kwargs):
        if "user_id" not in session:
            return jsonify({"error": "Please log in first."}), 401

        return function(*args, **kwargs)

    return wrapper


def admin_required(function):
    @wraps(function)
    @login_required
    def wrapper(*args, **kwargs):
        if session.get("role") != "admin":
            return jsonify({"error": "Admin access required."}), 403

        return function(*args, **kwargs)

    return wrapper


# -----------------------------------------------
# LOGIN ACTIVITY TRACKING
# -----------------------------------------------

def record_login(user_id):
    connection = get_db_connection()

    try:
        connection.execute("""
            INSERT INTO login_history (user_id, ip_address)
            VALUES (?, ?)
        """, (
            user_id,
            request.remote_addr
        ))

        connection.commit()

    finally:
        connection.close()


# -----------------------------------------------
# USER REGISTRATION
# -----------------------------------------------

@database_routes.route("/api/register", methods=["POST"])
def register():
    connection = None

    try:
        data = request.get_json() or {}

        username = data.get("username", "").strip()
        email = data.get("email", "").strip().lower()
        password = data.get("password", "")

        if not username or not email or not password:
            return jsonify({"error": "All fields are required."}), 400

        if len(password) < 8:
            return jsonify({
                "error": "Password must contain at least 8 characters."
            }), 400

        if "@" not in email or "." not in email:
            return jsonify({"error": "Enter a valid email address."}), 400

        if email in (DEMO_EMAIL, "admin@ecopulse.com"):
            return jsonify({
                "error": "This email address is reserved."
            }), 400

        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute("""
            INSERT INTO users (username, email, password_hash, role)
            VALUES (?, ?, ?, 'user')
        """, (
            username,
            email,
            generate_password_hash(password)
        ))

        user_id = cursor.lastrowid
        connection.commit()

        session.clear()
        session["user_id"] = user_id
        session["username"] = username
        session["email"] = email
        session["role"] = "user"

        record_login(user_id)

        return jsonify({
            "message": "Account created successfully.",
            "user": {
                "id": user_id,
                "username": username,
                "email": email,
                "role": "user"
            }
        }), 201

    except Exception as error:
        if connection:
            connection.rollback()

        if "UNIQUE constraint failed" in str(error):
            return jsonify({
                "error": "An account with this email already exists."
            }), 409

        return jsonify({"error": str(error)}), 500

    finally:
        if connection:
            connection.close()


# -----------------------------------------------
# REGISTERED USER AND ADMIN LOGIN
# -----------------------------------------------

@database_routes.route("/api/login", methods=["POST"])
def login():
    connection = None

    try:
        data = request.get_json() or {}

        email = data.get("email", "").strip().lower()
        password = data.get("password", "")

        if not email or not password:
            return jsonify({
                "error": "Email and password are required."
            }), 400

        connection = get_db_connection()

        user = connection.execute("""
            SELECT id, username, email, password_hash, role
            FROM users
            WHERE email = ?
        """, (email,)).fetchone()

        if not user or not check_password_hash(
            user["password_hash"], password
        ):
            return jsonify({
                "error": "Invalid email or password."
            }), 401

        session.clear()
        session["user_id"] = user["id"]
        session["username"] = user["username"]
        session["email"] = user["email"]
        session["role"] = user["role"]

        record_login(user["id"])

        return jsonify({
            "message": "Login successful.",
            "user": {
                "id": user["id"],
                "username": user["username"],
                "email": user["email"],
                "role": user["role"]
            }
        })

    except Exception as error:
        return jsonify({"error": str(error)}), 500

    finally:
        if connection:
            connection.close()


# -----------------------------------------------
# PUBLIC DEMO LOGIN
# -----------------------------------------------

@database_routes.route("/api/demo-login", methods=["POST"])
def demo_login():
    connection = None

    try:
        connection = get_db_connection()

        user = connection.execute("""
            SELECT id, username, email, password_hash, role
            FROM users
            WHERE email = ?
        """, (DEMO_EMAIL,)).fetchone()

        if not user or not check_password_hash(
            user["password_hash"], DEMO_PASSWORD
        ):
            return jsonify({
                "error": "Demo account is unavailable."
            }), 500

        session.clear()
        session["user_id"] = user["id"]
        session["username"] = user["username"]
        session["email"] = user["email"]
        session["role"] = "user"
        session["is_demo"] = True

        record_login(user["id"])

        return jsonify({
            "message": "Demo login successful.",
            "user": {
                "id": user["id"],
                "username": user["username"],
                "email": user["email"],
                "role": "user",
                "is_demo": True
            }
        })

    except Exception as error:
        return jsonify({"error": str(error)}), 500

    finally:
        if connection:
            connection.close()


# -----------------------------------------------
# CHECK CURRENT LOGIN
# -----------------------------------------------

@database_routes.route("/api/me", methods=["GET"])
@login_required
def current_user():
    return jsonify({
        "logged_in": True,
        "user": {
            "id": session["user_id"],
            "username": session["username"],
            "email": session["email"],
            "role": session.get("role", "user"),
            "is_demo": session.get("is_demo", False)
        }
    })


# -----------------------------------------------
# LOGOUT
# -----------------------------------------------

@database_routes.route("/api/logout", methods=["POST"])
def logout():
    session.clear()

    return jsonify({
        "message": "Logged out successfully."
    })


# -----------------------------------------------
# ADMIN: DASHBOARD OVERVIEW
# -----------------------------------------------

@database_routes.route("/api/admin/overview", methods=["GET"])
@admin_required
def admin_overview():
    connection = get_db_connection()

    try:
        cursor = connection.cursor()

        cursor.execute("SELECT COUNT(*) FROM users")
        total_users = cursor.fetchone()[0]

        cursor.execute("""
            SELECT COUNT(*) FROM users WHERE role = 'admin'
        """)
        total_admins = cursor.fetchone()[0]

        cursor.execute("SELECT COUNT(*) FROM login_history")
        total_logins = cursor.fetchone()[0]

        cursor.execute("SELECT COUNT(*) FROM monitoring_history")
        total_records = cursor.fetchone()[0]

        return jsonify({
            "total_users": total_users,
            "total_admins": total_admins,
            "total_logins": total_logins,
            "monitoring_records": total_records
        })

    finally:
        connection.close()


# -----------------------------------------------
# ADMIN: VIEW REGISTERED USERS
# -----------------------------------------------

@database_routes.route("/api/admin/users", methods=["GET"])
@admin_required
def admin_users():
    connection = get_db_connection()

    try:
        users = connection.execute("""
            SELECT
                id,
                username,
                email,
                role,
                created_at
            FROM users
            ORDER BY created_at DESC
        """).fetchall()

        return jsonify({
            "count": len(users),
            "users": [dict(user) for user in users]
        })

    finally:
        connection.close()


# -----------------------------------------------
# ADMIN: VIEW LOGIN HISTORY
# -----------------------------------------------

@database_routes.route("/api/admin/login-history", methods=["GET"])
@admin_required
def admin_login_history():
    connection = get_db_connection()

    try:
        records = connection.execute("""
            SELECT
                login_history.id,
                users.username,
                users.email,
                users.role,
                login_history.login_at,
                login_history.ip_address
            FROM login_history
            JOIN users
                ON login_history.user_id = users.id
            ORDER BY login_history.login_at DESC
        """).fetchall()

        return jsonify({
            "count": len(records),
            "history": [dict(record) for record in records]
        })

    finally:
        connection.close()


# -----------------------------------------------
# SAVE MONITORING HISTORY
# -----------------------------------------------

@database_routes.route("/api/monitoring-history", methods=["POST"])
@login_required
def save_monitoring_history():
    connection = None

    try:
        data = request.get_json() or {}

        module = data.get("module")
        city = data.get("city")
        state = data.get("state")
        monitoring_data = data.get("data")

        if not module:
            return jsonify({
                "error": "Monitoring module is required."
            }), 400

        connection = get_db_connection()

        cursor = connection.cursor()

        cursor.execute("""
            INSERT INTO monitoring_history
            (user_id, module, city, state, data_json)
            VALUES (?, ?, ?, ?, ?)
        """, (
            session["user_id"],
            module,
            city,
            state,
            json.dumps(monitoring_data)
        ))

        record_id = cursor.lastrowid
        connection.commit()

        return jsonify({
            "message": "Monitoring record saved successfully.",
            "record_id": record_id
        }), 201

    except Exception as error:
        if connection:
            connection.rollback()

        return jsonify({"error": str(error)}), 500

    finally:
        if connection:
            connection.close()


# -----------------------------------------------
# GET MONITORING HISTORY
# -----------------------------------------------

@database_routes.route("/api/monitoring-history", methods=["GET"])
@login_required
def get_monitoring_history():
    connection = get_db_connection()

    try:
        module = request.args.get("module")

        if module:
            records = connection.execute("""
                SELECT *
                FROM monitoring_history
                WHERE user_id = ? AND module = ?
                ORDER BY recorded_at DESC
            """, (session["user_id"], module)).fetchall()
        else:
            records = connection.execute("""
                SELECT *
                FROM monitoring_history
                WHERE user_id = ?
                ORDER BY recorded_at DESC
            """, (session["user_id"],)).fetchall()

        history = []

        for record in records:
            history.append({
                "id": record["id"],
                "module": record["module"],
                "city": record["city"],
                "state": record["state"],
                "data": json.loads(record["data_json"])
                    if record["data_json"] else None,
                "recorded_at": record["recorded_at"]
            })

        return jsonify({
            "count": len(history),
            "history": history
        })

    finally:
        connection.close()


# -----------------------------------------------
# DATABASE STATUS
# -----------------------------------------------

@database_routes.route("/api/database-health", methods=["GET"])
def database_health():
    connection = get_db_connection()

    try:
        cursor = connection.cursor()

        cursor.execute("SELECT COUNT(*) FROM users")
        users_count = cursor.fetchone()[0]

        cursor.execute("SELECT COUNT(*) FROM monitoring_history")
        history_count = cursor.fetchone()[0]

        cursor.execute("SELECT COUNT(*) FROM login_history")
        login_count = cursor.fetchone()[0]

        return jsonify({
            "status": "connected",
            "database": "SQLite",
            "users": users_count,
            "monitoring_records": history_count,
            "login_records": login_count
        })

    except Exception as error:
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 500

    finally:
        connection.close()

# -----------------------------------------------
# ADMIN: CLEAR MONITORING AND LOGIN HISTORY
# -----------------------------------------------

@database_routes.route("/api/admin/clear-history", methods=["DELETE"])
@admin_required
def clear_history():
    connection = get_db_connection()

    try:
        connection.execute("DELETE FROM monitoring_history")
        connection.execute("DELETE FROM login_history")
        connection.commit()

        return jsonify({
            "message": "Monitoring and login history cleared successfully.",
            "monitoring_records": 0,
            "login_records": 0
        })

    except Exception as error:
        connection.rollback()
        return jsonify({"error": str(error)}), 500

    finally:
        connection.close()
