import requests

SECURITY_HEADERS = {
    "Strict-Transport-Security": {
        "weight": 20,
        "description": "Forces browsers to use HTTPS, preventing downgrade attacks.",
        "recommendation": "Set 'Strict-Transport-Security: max-age=31536000; includeSubDomains'.",
    },
    "Content-Security-Policy": {
        "weight": 20,
        "description": "Restricts sources of scripts, styles, and other resources to prevent XSS.",
        "recommendation": "Define a strict Content-Security-Policy limiting allowed origins.",
    },
    "X-Frame-Options": {
        "weight": 15,
        "description": "Prevents the site from being embedded in iframes, mitigating clickjacking.",
        "recommendation": "Set 'X-Frame-Options: DENY' or 'SAMEORIGIN'.",
    },
    "X-Content-Type-Options": {
        "weight": 12,
        "description": "Stops browsers from MIME-sniffing responses away from declared content type.",
        "recommendation": "Set 'X-Content-Type-Options: nosniff'.",
    },
    "Referrer-Policy": {
        "weight": 10,
        "description": "Controls how much referrer information is shared with requests.",
        "recommendation": "Set 'Referrer-Policy: strict-origin-when-cross-origin'.",
    },
    "Permissions-Policy": {
        "weight": 10,
        "description": "Restricts access to sensitive browser features like camera and geolocation.",
        "recommendation": "Define a Permissions-Policy limiting powerful feature access.",
    },
    "X-XSS-Protection": {
        "weight": 8,
        "description": "Legacy header that enables the browser's built-in XSS filter.",
        "recommendation": "Set 'X-XSS-Protection: 1; mode=block' for older browser support.",
    },
    "Cross-Origin-Opener-Policy": {
        "weight": 5,
        "description": "Isolates browsing context to protect against cross-origin attacks.",
        "recommendation": "Set 'Cross-Origin-Opener-Policy: same-origin'.",
    },
}


def check_headers(url: str, timeout: float = 8.0):
    target = url.strip()
    if not target.startswith("http://") and not target.startswith("https://"):
        target = "https://" + target

    try:
        response = requests.get(target, timeout=timeout, allow_redirects=True, headers={
            "User-Agent": "CyberShield-AI-Scanner/1.0"
        })
    except requests.exceptions.SSLError:
        try:
            response = requests.get(target.replace("https://", "http://"), timeout=timeout, allow_redirects=True)
        except requests.exceptions.RequestException as e:
            return {"success": False, "error": f"Connection failed: {str(e)}"}
    except requests.exceptions.RequestException as e:
        return {"success": False, "error": f"Could not reach '{target}': {str(e)}"}

    headers = response.headers
    results = []
    total_weight = sum(h["weight"] for h in SECURITY_HEADERS.values())
    earned = 0

    for header_name, meta in SECURITY_HEADERS.items():
        present = header_name in headers
        value = headers.get(header_name, None)
        if present:
            earned += meta["weight"]
        results.append({
            "header": header_name,
            "present": present,
            "value": value,
            "description": meta["description"],
            "recommendation": None if present else meta["recommendation"],
        })

    score = round((earned / total_weight) * 100)

    if score >= 85:
        grade = "A"
    elif score >= 70:
        grade = "B"
    elif score >= 50:
        grade = "C"
    elif score >= 30:
        grade = "D"
    else:
        grade = "F"

    return {
        "success": True,
        "url": target,
        "finalUrl": response.url,
        "statusCode": response.status_code,
        "server": headers.get("Server", "Not disclosed"),
        "poweredBy": headers.get("X-Powered-By", "Not disclosed"),
        "score": score,
        "grade": grade,
        "headers": results,
        "missingCount": sum(1 for r in results if not r["present"]),
    }
