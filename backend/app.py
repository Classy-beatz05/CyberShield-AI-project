import os
from flask import Flask, jsonify
from flask_cors import CORS

from config import Config
from extensions import db, bcrypt

from routes.auth import auth_bp
from routes.password import password_bp
from routes.encrypt import encrypt_bp
from routes.scanners import scanners_bp
from routes.reports import reports_bp
from routes.dashboard import dashboard_bp


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)

    CORS(app, resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}}, supports_credentials=True)

    db.init_app(app)
    bcrypt.init_app(app)

    app.register_blueprint(auth_bp)
    app.register_blueprint(password_bp)
    app.register_blueprint(encrypt_bp)
    app.register_blueprint(scanners_bp)
    app.register_blueprint(reports_bp)
    app.register_blueprint(dashboard_bp)

    @app.route("/api/health", methods=["GET"])
    def health():
        return jsonify({"status": "ok", "service": "CyberShield AI API"}), 200

    @app.errorhandler(404)
    def not_found(e):
        return jsonify({"error": "Endpoint not found."}), 404

    @app.errorhandler(413)
    def too_large(e):
        return jsonify({"error": "File is too large."}), 413

    @app.errorhandler(500)
    def server_error(e):
        return jsonify({"error": "Internal server error. Please try again."}), 500

    with app.app_context():
        db.create_all()

    return app


app = create_app()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
