import os
from datetime import timedelta

BASE_DIR = os.path.abspath(os.path.dirname(__file__))


class Config:
    """Central application configuration."""
    SECRET_KEY = os.environ.get("SECRET_KEY", "cybershield-ai-dev-secret-change-in-production")
    JWT_SECRET_KEY = os.environ.get("JWT_SECRET_KEY", "cybershield-ai-jwt-secret-change-in-production")
    JWT_EXPIRY = timedelta(days=7)

    SQLALCHEMY_DATABASE_URI = "sqlite:///" + os.path.join(BASE_DIR, "cybershield.db")
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads")
    MAX_CONTENT_LENGTH = 50 * 1024 * 1024  # 50 MB max upload

    CORS_ORIGINS = os.environ.get("CORS_ORIGINS", "*")
