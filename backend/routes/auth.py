import re
from flask import Blueprint, request, jsonify
from extensions import db, bcrypt
from models.models import User
from utils.security import generate_token, token_required

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")

EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json(silent=True) or {}
    full_name = (data.get("fullName") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not full_name or len(full_name) < 2:
        return jsonify({"error": "Please enter your full name."}), 400
    if not EMAIL_REGEX.match(email):
        return jsonify({"error": "Please enter a valid email address."}), 400
    if len(password) < 8:
        return jsonify({"error": "Password must be at least 8 characters long."}), 400
    if User.query.filter_by(email=email).first():
        return jsonify({"error": "An account with this email already exists."}), 409

    password_hash = bcrypt.generate_password_hash(password).decode("utf-8")
    user = User(full_name=full_name, email=email, password_hash=password_hash)
    db.session.add(user)
    db.session.commit()

    token = generate_token(user.id)
    return jsonify({"token": token, "user": user.to_dict()}), 201


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    user = User.query.filter_by(email=email).first()
    if not user or not bcrypt.check_password_hash(user.password_hash, password):
        return jsonify({"error": "Invalid email or password."}), 401

    token = generate_token(user.id)
    return jsonify({"token": token, "user": user.to_dict()}), 200


@auth_bp.route("/me", methods=["GET"])
@token_required
def me(current_user):
    return jsonify({"user": current_user.to_dict()}), 200


@auth_bp.route("/profile", methods=["PUT"])
@token_required
def update_profile(current_user):
    data = request.get_json(silent=True) or {}
    if "fullName" in data and data["fullName"].strip():
        current_user.full_name = data["fullName"].strip()
    if "role" in data and data["role"].strip():
        current_user.role = data["role"].strip()
    if "avatarSeed" in data:
        current_user.avatar_seed = data["avatarSeed"]
    if "emailAlerts" in data:
        current_user.email_alerts = bool(data["emailAlerts"])
    if "pushAlerts" in data:
        current_user.push_alerts = bool(data["pushAlerts"])
    if "weeklyDigest" in data:
        current_user.weekly_digest = bool(data["weeklyDigest"])
    if "twoFactorEnabled" in data:
        current_user.two_factor_enabled = bool(data["twoFactorEnabled"])
    if "darkMode" in data:
        current_user.dark_mode = bool(data["darkMode"])

    db.session.commit()
    return jsonify({"user": current_user.to_dict()}), 200


@auth_bp.route("/change-password", methods=["PUT"])
@token_required
def change_password(current_user):
    data = request.get_json(silent=True) or {}
    current_password = data.get("currentPassword", "")
    new_password = data.get("newPassword", "")

    if not bcrypt.check_password_hash(current_user.password_hash, current_password):
        return jsonify({"error": "Current password is incorrect."}), 401
    if len(new_password) < 8:
        return jsonify({"error": "New password must be at least 8 characters long."}), 400

    current_user.password_hash = bcrypt.generate_password_hash(new_password).decode("utf-8")
    db.session.commit()
    return jsonify({"message": "Password updated successfully."}), 200
