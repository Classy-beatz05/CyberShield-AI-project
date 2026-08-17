from flask import Blueprint, jsonify
from models.models import Report
from utils.security import token_required

dashboard_bp = Blueprint("dashboard", __name__, url_prefix="/api/dashboard")

SEVERITY_PENALTY = {"Critical": 25, "High": 15, "Medium": 8, "Low": 3, "Info": 0}


@dashboard_bp.route("/summary", methods=["GET"])
@token_required
def summary(current_user):
    reports = Report.query.filter_by(user_id=current_user.id).order_by(Report.created_at.desc()).all()

    total_scans = len(reports)
    penalty = sum(SEVERITY_PENALTY.get(r.severity, 0) for r in reports[:20])
    overall_score = max(0, 100 - min(100, penalty))

    threat_alerts = [r.to_dict() for r in reports if r.severity in ("Critical", "High")][:8]
    recent_activity = [r.to_dict() for r in reports[:8]]
    recent_reports = [r.to_dict() for r in reports[:5]]

    severity_breakdown = {"Critical": 0, "High": 0, "Medium": 0, "Low": 0, "Info": 0}
    tool_usage = {}
    for r in reports:
        severity_breakdown[r.severity] = severity_breakdown.get(r.severity, 0) + 1
        tool_usage[r.tool] = tool_usage.get(r.tool, 0) + 1

    return jsonify({
        "overallScore": overall_score,
        "totalScans": total_scans,
        "threatAlerts": threat_alerts,
        "recentActivity": recent_activity,
        "recentReports": recent_reports,
        "severityBreakdown": severity_breakdown,
        "toolUsage": tool_usage,
    }), 200
