import json
from extensions import db
from models.models import Report


def save_report(user_id, tool, target, severity, score, summary, details):
    report = Report(
        user_id=user_id,
        tool=tool,
        target=target,
        severity=severity,
        score=score,
        summary=summary,
        details_json=json.dumps(details, default=str),
    )
    db.session.add(report)
    db.session.commit()
    return report
