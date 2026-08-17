import re
import ssl
import socket
import datetime
from urllib.parse import urlparse

SUSPICIOUS_KEYWORDS = [
    "login", "verify", "update", "secure", "account", "banking", "confirm",
    "signin", "webscr", "password", "suspend", "unlock", "wallet", "gift",
    "billing", "invoice", "urgent", "reward", "claim",
]

TRUSTED_TLDS = {"com", "org", "net", "edu", "gov", "io", "co", "in"}
SUSPICIOUS_TLDS = {"xyz", "top", "tk", "gq", "ml", "ga", "cf", "info", "click", "loan", "work"}
URL_SHORTENERS = {"bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd", "buff.ly", "rebrand.ly"}


def _has_ip_host(hostname):
    return bool(re.match(r"^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$", hostname))


def _check_ssl(hostname):
    try:
        context = ssl.create_default_context()
        with socket.create_connection((hostname, 443), timeout=4) as sock:
            with context.wrap_socket(sock, server_hostname=hostname):
                return True
    except Exception:
        return False


def _domain_age_days(hostname):
    try:
        import whois
        w = whois.whois(hostname)
        creation = w.creation_date
        if isinstance(creation, list):
            creation = creation[0]
        if not creation:
            return None
        if isinstance(creation, str):
            return None
        delta = datetime.datetime.now() - creation
        return delta.days
    except Exception:
        return None


def analyze_url(raw_url: str):
    url = raw_url.strip()
    if not re.match(r"^https?://", url):
        url = "http://" + url

    parsed = urlparse(url)
    hostname = parsed.hostname or ""
    path = parsed.path or ""
    full = url.lower()

    reasons = []
    risk_points = 0
    max_points = 0

    # 1. IP address as hostname
    max_points += 15
    if _has_ip_host(hostname):
        risk_points += 15
        reasons.append({"flag": "danger", "text": "URL uses a raw IP address instead of a domain name."})
    else:
        reasons.append({"flag": "safe", "text": "URL uses a standard domain name (not a raw IP)."})

    # 2. HTTPS / SSL validity
    max_points += 20
    has_https = parsed.scheme == "https"
    ssl_valid = _check_ssl(hostname) if hostname else False
    if not has_https:
        risk_points += 12
        reasons.append({"flag": "warning", "text": "URL does not use HTTPS encryption."})
    if hostname and not ssl_valid:
        risk_points += 8
        reasons.append({"flag": "danger", "text": "No valid SSL/TLS certificate could be established."})
    elif ssl_valid:
        reasons.append({"flag": "safe", "text": "Valid SSL/TLS certificate detected."})

    # 3. Suspicious TLD
    max_points += 12
    tld = hostname.split(".")[-1] if "." in hostname else ""
    if tld in SUSPICIOUS_TLDS:
        risk_points += 12
        reasons.append({"flag": "danger", "text": f"Domain uses a high-risk top-level domain ('.{tld}')."})
    elif tld in TRUSTED_TLDS:
        reasons.append({"flag": "safe", "text": f"Domain uses a commonly trusted top-level domain ('.{tld}')."})

    # 4. URL shortener
    max_points += 10
    if hostname in URL_SHORTENERS:
        risk_points += 10
        reasons.append({"flag": "warning", "text": "URL uses a link-shortening service, which can mask the real destination."})

    # 5. Excessive subdomains
    max_points += 10
    subdomain_count = max(0, hostname.count(".") - 1)
    if subdomain_count >= 3:
        risk_points += 10
        reasons.append({"flag": "danger", "text": f"Domain contains an unusually high number of subdomains ({subdomain_count})."})
    elif subdomain_count >= 2:
        risk_points += 5
        reasons.append({"flag": "warning", "text": "Domain contains multiple nested subdomains."})

    # 6. Suspicious keywords in URL
    max_points += 15
    found_keywords = [kw for kw in SUSPICIOUS_KEYWORDS if kw in full]
    if found_keywords:
        pts = min(15, len(found_keywords) * 4)
        risk_points += pts
        reasons.append({
            "flag": "warning",
            "text": f"URL contains sensitive/urgent keywords often used in phishing: {', '.join(found_keywords[:5])}.",
        })

    # 7. '@' symbol trick
    max_points += 10
    if "@" in url:
        risk_points += 10
        reasons.append({"flag": "danger", "text": "URL contains an '@' symbol, often used to disguise the real destination."})

    # 8. Excessive hyphens (typosquatting indicator)
    max_points += 8
    hyphen_count = hostname.count("-")
    if hyphen_count >= 3:
        risk_points += 8
        reasons.append({"flag": "warning", "text": "Domain contains multiple hyphens, a common typosquatting pattern."})

    # 9. Very long URL
    max_points += 8
    if len(url) > 100:
        risk_points += 8
        reasons.append({"flag": "warning", "text": "URL is unusually long, which can be used to hide malicious paths."})

    # 10. Domain age (best-effort; may be unavailable without network access)
    domain_age = _domain_age_days(hostname) if hostname and not _has_ip_host(hostname) else None
    max_points += 12
    if domain_age is not None:
        if domain_age < 90:
            risk_points += 12
            reasons.append({"flag": "danger", "text": f"Domain was registered recently ({domain_age} days ago)."})
        elif domain_age < 365:
            risk_points += 4
            reasons.append({"flag": "warning", "text": f"Domain is relatively new ({domain_age} days old)."})
        else:
            reasons.append({"flag": "safe", "text": f"Domain has an established registration history ({domain_age} days old)."})
    else:
        reasons.append({"flag": "info", "text": "Domain age could not be determined (WHOIS lookup unavailable)."})

    risk_score = round(min(100, (risk_points / max_points) * 100)) if max_points else 0
    confidence = round(min(99, 60 + (len(reasons) * 3)))

    if risk_score >= 70:
        verdict = "Phishing"
        risk_level = "Critical"
    elif risk_score >= 45:
        verdict = "Suspicious"
        risk_level = "High"
    elif risk_score >= 20:
        verdict = "Likely Safe"
        risk_level = "Medium"
    else:
        verdict = "Safe"
        risk_level = "Low"

    return {
        "success": True,
        "url": url,
        "hostname": hostname,
        "verdict": verdict,
        "riskLevel": risk_level,
        "riskScore": risk_score,
        "confidence": confidence,
        "httpsUsed": has_https,
        "sslValid": ssl_valid,
        "domainAgeDays": domain_age,
        "reasons": reasons,
    }
