from datetime import datetime
from extensions import db


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    full_name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(180), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    avatar_seed = db.Column(db.String(60), default="shield")
    role = db.Column(db.String(30), default="Security Analyst")
    two_factor_enabled = db.Column(db.Boolean, default=False)
    email_alerts = db.Column(db.Boolean, default=True)
    push_alerts = db.Column(db.Boolean, default=True)
    weekly_digest = db.Column(db.Boolean, default=True)
    dark_mode = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    reports = db.relationship("Report", backref="user", lazy=True, cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "fullName": self.full_name,
            "email": self.email,
            "avatarSeed": self.avatar_seed,
            "role": self.role,
            "twoFactorEnabled": self.two_factor_enabled,
            "emailAlerts": self.email_alerts,
            "pushAlerts": self.push_alerts,
            "weeklyDigest": self.weekly_digest,
            "darkMode": self.dark_mode,
            "createdAt": self.created_at.isoformat(),
        }


class Report(db.Model):
    __tablename__ = "reports"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    tool = db.Column(db.String(60), nullable=False)          # e.g. "Port Scanner"
    target = db.Column(db.String(255), nullable=False)       # e.g. "example.com"
    severity = db.Column(db.String(20), default="Info")      # Critical/High/Medium/Low/Info
    score = db.Column(db.Integer, default=0)                 # 0-100 normalized score
    summary = db.Column(db.String(500), default="")
    details_json = db.Column(db.Text, default="{}")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        import json
        return {
            "id": self.id,
            "tool": self.tool,
            "target": self.target,
            "severity": self.severity,
            "score": self.score,
            "summary": self.summary,
            "details": json.loads(self.details_json or "{}"),
            "createdAt": self.created_at.isoformat(),
        }
