import io
from flask import Blueprint, request, jsonify, send_file
from extensions import db
from models.models import Report
from utils.security import token_required

reports_bp = Blueprint("reports", __name__, url_prefix="/api/reports")


@reports_bp.route("", methods=["GET"])
@token_required
def list_reports(current_user):
    query = Report.query.filter_by(user_id=current_user.id)

    search = request.args.get("search", "").strip()
    tool = request.args.get("tool", "").strip()
    severity = request.args.get("severity", "").strip()

    if search:
        query = query.filter(Report.target.ilike(f"%{search}%"))
    if tool and tool != "All":
        query = query.filter(Report.tool == tool)
    if severity and severity != "All":
        query = query.filter(Report.severity == severity)

    reports = query.order_by(Report.created_at.desc()).all()
    return jsonify({"reports": [r.to_dict() for r in reports], "total": len(reports)}), 200


@reports_bp.route("/<int:report_id>", methods=["GET"])
@token_required
def get_report(current_user, report_id):
    report = Report.query.filter_by(id=report_id, user_id=current_user.id).first()
    if not report:
        return jsonify({"error": "Report not found."}), 404
    return jsonify({"report": report.to_dict()}), 200


@reports_bp.route("/<int:report_id>", methods=["DELETE"])
@token_required
def delete_report(current_user, report_id):
    report = Report.query.filter_by(id=report_id, user_id=current_user.id).first()
    if not report:
        return jsonify({"error": "Report not found."}), 404
    db.session.delete(report)
    db.session.commit()
    return jsonify({"message": "Report deleted successfully."}), 200


@reports_bp.route("/bulk-delete", methods=["POST"])
@token_required
def bulk_delete(current_user):
    ids = (request.get_json(silent=True) or {}).get("ids", [])
    Report.query.filter(Report.user_id == current_user.id, Report.id.in_(ids)).delete(synchronize_session=False)
    db.session.commit()
    return jsonify({"message": f"Deleted {len(ids)} report(s)."}), 200


@reports_bp.route("/<int:report_id>/pdf", methods=["GET"])
@token_required
def download_pdf(current_user, report_id):
    report = Report.query.filter_by(id=report_id, user_id=current_user.id).first()
    if not report:
        return jsonify({"error": "Report not found."}), 404

    from reportlab.lib.pagesizes import A4
    from reportlab.lib import colors
    from reportlab.lib.units import mm
    from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
    from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, topMargin=25 * mm, bottomMargin=20 * mm)
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle("TitleStyle", parent=styles["Title"], textColor=colors.HexColor("#73976A"))
    heading_style = ParagraphStyle("HeadingStyle", parent=styles["Heading2"], textColor=colors.HexColor("#677E61"))

    elements = [
        Paragraph("CyberShield AI — Security Scan Report", title_style),
        Spacer(1, 12),
        Paragraph(f"<b>Tool:</b> {report.tool}", styles["Normal"]),
        Paragraph(f"<b>Target:</b> {report.target}", styles["Normal"]),
        Paragraph(f"<b>Severity:</b> {report.severity}", styles["Normal"]),
        Paragraph(f"<b>Score:</b> {report.score}/100", styles["Normal"]),
        Paragraph(f"<b>Date:</b> {report.created_at.strftime('%Y-%m-%d %H:%M UTC')}", styles["Normal"]),
        Spacer(1, 16),
        Paragraph("Summary", heading_style),
        Paragraph(report.summary or "No summary available.", styles["Normal"]),
        Spacer(1, 16),
        Paragraph("Details", heading_style),
    ]

    import json
    details = json.loads(report.details_json or "{}")
    table_data = [["Field", "Value"]]
    for k, v in details.items():
        if isinstance(v, (dict, list)):
            continue
        table_data.append([str(k), str(v)[:80]])

    if len(table_data) > 1:
        t = Table(table_data, colWidths=[150, 320])
        t.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#73976A")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTSIZE", (0, 0), (-1, -1), 9),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#BD4444")),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F1DEC4")]),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ]))
        elements.append(t)
    else:
        elements.append(Paragraph("No structured details available for this scan.", styles["Normal"]))

    doc.build(elements)
    buffer.seek(0)

    return send_file(
        buffer, as_attachment=True,
        download_name=f"CyberShield_Report_{report.id}.pdf",
        mimetype="application/pdf",
    )
