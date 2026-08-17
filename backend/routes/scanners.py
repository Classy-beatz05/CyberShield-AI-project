from flask import Blueprint, request, jsonify
from utils.ssl_checker import check_ssl
from utils.header_checker import check_headers
from utils.port_scanner import scan_ports
from utils.vuln_scanner import run_vulnerability_scan
from utils.phishing_detector import analyze_url
from utils.security import token_required
from utils.report_helper import save_report

scanners_bp = Blueprint("scanners", __name__, url_prefix="/api")


@scanners_bp.route("/ssl/check", methods=["POST"])
@token_required
def ssl_check(current_user):
    data = request.get_json(silent=True) or {}
    target = (data.get("target") or "").strip()
    if not target:
        return jsonify({"error": "Please provide a domain to check."}), 400

    result = check_ssl(target)
    if not result.get("success"):
        return jsonify(result), 400

    severity = "Critical" if result["status"] == "Expired" else ("Medium" if result["status"] == "Expiring Soon" else "Info")
    score = 20 if result["status"] == "Expired" else (60 if result["status"] == "Expiring Soon" else 95)
    save_report(current_user.id, "SSL/TLS Checker", result["hostname"], severity, score,
                f"Certificate status: {result['status']}, expires {result['validTo']}.", result)

    return jsonify(result), 200


@scanners_bp.route("/headers/check", methods=["POST"])
@token_required
def headers_check(current_user):
    data = request.get_json(silent=True) or {}
    url = (data.get("url") or "").strip()
    if not url:
        return jsonify({"error": "Please provide a URL to check."}), 400

    result = check_headers(url)
    if not result.get("success"):
        return jsonify(result), 400

    severity = {"A": "Info", "B": "Low", "C": "Medium", "D": "High", "F": "Critical"}[result["grade"]]
    save_report(current_user.id, "Security Header Checker", result["url"], severity, result["score"],
                f"Header grade: {result['grade']} ({result['missingCount']} headers missing).", result)

    return jsonify(result), 200


@scanners_bp.route("/portscan/run", methods=["POST"])
@token_required
def portscan_run(current_user):
    data = request.get_json(silent=True) or {}
    target = (data.get("target") or "").strip()
    scan_type = data.get("scanType", "quick")
    if not target:
        return jsonify({"error": "Please provide a target IP or domain."}), 400
    if scan_type not in ("quick", "full"):
        scan_type = "quick"

    result = scan_ports(target, scan_type)
    if not result.get("success"):
        return jsonify(result), 400

    severity = "High" if result["openCount"] >= 8 else ("Medium" if result["openCount"] >= 3 else "Info")
    score = min(100, result["openCount"] * 8)
    save_report(current_user.id, "Port Scanner", result["hostname"], severity, score,
                f"{result['openCount']} open ports found ({scan_type} scan).", result)

    return jsonify(result), 200


@scanners_bp.route("/vulnscan/run", methods=["POST"])
@token_required
def vulnscan_run(current_user):
    data = request.get_json(silent=True) or {}
    target = (data.get("target") or "").strip()
    scan_type = data.get("scanType", "quick")
    if not target:
        return jsonify({"error": "Please provide a target IP or domain."}), 400

    result = run_vulnerability_scan(target, scan_type)
    if not result.get("success"):
        return jsonify(result), 400

    save_report(current_user.id, "Vulnerability Scanner", result["hostname"], result["riskLevel"],
                result["riskScore"], f"{len(result['findings'])} vulnerabilities found, risk level {result['riskLevel']}.",
                result)

    return jsonify(result), 200


@scanners_bp.route("/phishing/check", methods=["POST"])
@token_required
def phishing_check(current_user):
    data = request.get_json(silent=True) or {}
    url = (data.get("url") or "").strip()
    if not url:
        return jsonify({"error": "Please provide a URL to analyze."}), 400

    result = analyze_url(url)

    save_report(current_user.id, "AI Phishing URL Detector", result["hostname"] or url, result["riskLevel"],
                result["riskScore"], f"Verdict: {result['verdict']} ({result['riskScore']}/100 risk).", result)

    return jsonify(result), 200
