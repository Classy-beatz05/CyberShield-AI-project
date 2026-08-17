from flask import Blueprint, request, jsonify
from utils.password_analyzer import analyze_password
from utils.security import token_required
from utils.report_helper import save_report

password_bp = Blueprint("password", __name__, url_prefix="/api/password")

SEVERITY_MAP = {
    "Very Weak": "Critical", "Weak": "High", "Moderate": "Medium",
    "Strong": "Low", "Very Strong": "Info", "Empty": "Info",
}


@password_bp.route("/check", methods=["POST"])
@token_required
def check_password(current_user):
    data = request.get_json(silent=True) or {}
    password = data.get("password", "")
    save = data.get("save", True)

    result = analyze_password(password)

    if save and password:
        save_report(
            current_user.id, "Password Strength Checker", "•" * min(len(password), 12),
            SEVERITY_MAP.get(result["label"], "Info"), result["score"],
            f"Password strength: {result['label']} ({result['score']}/100)",
            {"label": result["label"], "entropy": result["entropy"], "crackTime": result["crackTime"]},
        )

    return jsonify(result), 200
