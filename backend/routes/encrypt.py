import os
import io
import uuid
from flask import Blueprint, request, jsonify, send_file, current_app
from utils.aes_crypto import encrypt_bytes, decrypt_bytes
from utils.security import token_required
from utils.report_helper import save_report

encrypt_bp = Blueprint("encrypt", __name__, url_prefix="/api/encrypt")

MAX_FILE_SIZE = 45 * 1024 * 1024  # 45 MB


@encrypt_bp.route("/file", methods=["POST"])
@token_required
def encrypt_file(current_user):
    if "file" not in request.files:
        return jsonify({"error": "No file was uploaded."}), 400

    uploaded = request.files["file"]
    password = request.form.get("password", "")
    action = request.form.get("action", "encrypt")

    if uploaded.filename == "":
        return jsonify({"error": "No file was selected."}), 400
    if len(password) < 6:
        return jsonify({"error": "Encryption password must be at least 6 characters."}), 400

    file_bytes = uploaded.read()
    if len(file_bytes) > MAX_FILE_SIZE:
        return jsonify({"error": "File exceeds the 45 MB size limit."}), 400
    if len(file_bytes) == 0:
        return jsonify({"error": "The uploaded file is empty."}), 400

    try:
        if action == "encrypt":
            output_bytes = encrypt_bytes(file_bytes, password)
            output_name = uploaded.filename + ".cshld"
        elif action == "decrypt":
            output_bytes = decrypt_bytes(file_bytes, password)
            output_name = uploaded.filename[:-6] if uploaded.filename.endswith(".cshld") else "decrypted_" + uploaded.filename
        else:
            return jsonify({"error": "Invalid action. Use 'encrypt' or 'decrypt'."}), 400
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception:
        return jsonify({"error": "An unexpected error occurred while processing the file."}), 500

    save_report(
        current_user.id, "AES File Encryptor", uploaded.filename, "Info",
        100 if action == "encrypt" else 0,
        f"File {'encrypted' if action == 'encrypt' else 'decrypted'} using AES-256-CBC.",
        {"action": action, "originalName": uploaded.filename, "outputName": output_name, "sizeBytes": len(file_bytes)},
    )

    return send_file(
        io.BytesIO(output_bytes),
        as_attachment=True,
        download_name=output_name,
        mimetype="application/octet-stream",
    )
