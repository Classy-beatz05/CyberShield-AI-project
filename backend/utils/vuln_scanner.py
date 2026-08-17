from utils.port_scanner import scan_ports

# Curated reference dataset mapping common services/ports to representative
# publicly documented CVE classes and typical CVSS ranges, used to generate
# realistic vulnerability findings for services discovered during a scan.
SERVICE_VULN_DB = {
    "FTP": [
        {"cve": "CVE-2021-3618", "title": "Anonymous FTP access allows information disclosure",
         "cvss": 7.5, "severity": "High",
         "recommendation": "Disable anonymous FTP login and migrate to SFTP/FTPS."},
        {"cve": "CVE-2015-3306", "title": "ProFTPD mod_copy remote command execution",
         "cvss": 9.8, "severity": "Critical",
         "recommendation": "Patch FTP daemon to the latest stable release immediately."},
    ],
    "Telnet": [
        {"cve": "CVE-1999-0619", "title": "Telnet transmits credentials in cleartext",
         "cvss": 9.1, "severity": "Critical",
         "recommendation": "Disable Telnet entirely and replace with SSH."},
    ],
    "SSH": [
        {"cve": "CVE-2020-15778", "title": "OpenSSH scp command injection via crafted filenames",
         "cvss": 6.8, "severity": "Medium",
         "recommendation": "Upgrade OpenSSH to the latest version and disable password auth in favor of keys."},
    ],
    "SMTP": [
        {"cve": "CVE-2020-7247", "title": "OpenSMTPD remote code execution",
         "cvss": 9.8, "severity": "Critical",
         "recommendation": "Update mail transfer agent and restrict SMTP relay access."},
    ],
    "SMTP-Sub": [
        {"cve": "CVE-2020-7247", "title": "OpenSMTPD remote code execution",
         "cvss": 9.8, "severity": "Critical",
         "recommendation": "Update mail transfer agent and restrict SMTP relay access."},
    ],
    "HTTP": [
        {"cve": "CVE-2021-41773", "title": "Apache HTTP Server path traversal and RCE",
         "cvss": 9.8, "severity": "Critical",
         "recommendation": "Update web server to a patched version and enforce access controls on cgi-bin."},
        {"cve": "CVE-2017-5638", "title": "Apache Struts Jakarta Multipart parser RCE",
         "cvss": 10.0, "severity": "Critical",
         "recommendation": "Patch application framework and validate Content-Type headers."},
    ],
    "HTTP-Alt": [
        {"cve": "CVE-2021-41773", "title": "Apache HTTP Server path traversal and RCE",
         "cvss": 9.8, "severity": "Critical",
         "recommendation": "Update web server to a patched version and restrict admin panels behind auth."},
    ],
    "HTTPS": [
        {"cve": "CVE-2014-0160", "title": "OpenSSL Heartbleed information disclosure",
         "cvss": 7.5, "severity": "High",
         "recommendation": "Ensure OpenSSL is patched beyond 1.0.1g and rotate TLS certificates."},
    ],
    "HTTPS-Alt": [
        {"cve": "CVE-2014-0160", "title": "OpenSSL Heartbleed information disclosure",
         "cvss": 7.5, "severity": "High",
         "recommendation": "Ensure OpenSSL is patched and rotate TLS certificates."},
    ],
    "SMB": [
        {"cve": "CVE-2017-0144", "title": "EternalBlue SMBv1 remote code execution",
         "cvss": 9.8, "severity": "Critical",
         "recommendation": "Disable SMBv1 and apply MS17-010 security patch immediately."},
    ],
    "NetBIOS": [
        {"cve": "CVE-2003-0661", "title": "NetBIOS name service information disclosure",
         "cvss": 5.3, "severity": "Medium",
         "recommendation": "Restrict NetBIOS to internal trusted networks only."},
    ],
    "RDP": [
        {"cve": "CVE-2019-0708", "title": "BlueKeep RDP remote code execution",
         "cvss": 9.8, "severity": "Critical",
         "recommendation": "Patch RDP service and enable Network Level Authentication (NLA)."},
    ],
    "MySQL": [
        {"cve": "CVE-2021-2154", "title": "MySQL Server privilege escalation vulnerability",
         "cvss": 7.2, "severity": "High",
         "recommendation": "Upgrade MySQL and restrict remote root login."},
    ],
    "MSSQL": [
        {"cve": "CVE-2020-0618", "title": "Microsoft SQL Server Reporting Services RCE",
         "cvss": 8.8, "severity": "High",
         "recommendation": "Apply latest SQL Server cumulative update."},
    ],
    "PostgreSQL": [
        {"cve": "CVE-2019-10164", "title": "PostgreSQL stack-based buffer overflow",
         "cvss": 8.8, "severity": "High",
         "recommendation": "Upgrade PostgreSQL and restrict listening interfaces."},
    ],
    "Redis": [
        {"cve": "CVE-2022-0543", "title": "Redis Lua sandbox escape leading to RCE",
         "cvss": 10.0, "severity": "Critical",
         "recommendation": "Require authentication (requirepass) and bind Redis to localhost only."},
    ],
    "MongoDB": [
        {"cve": "CVE-2021-20329", "title": "MongoDB unauthenticated access to database",
         "cvss": 8.1, "severity": "High",
         "recommendation": "Enable authentication and disable public bind by default."},
    ],
    "Elasticsearch": [
        {"cve": "CVE-2015-1427", "title": "Elasticsearch Groovy scripting sandbox RCE",
         "cvss": 9.8, "severity": "Critical",
         "recommendation": "Disable dynamic scripting and restrict network exposure."},
    ],
    "VNC": [
        {"cve": "CVE-2019-15679", "title": "VNC server weak/no authentication",
         "cvss": 8.1, "severity": "High",
         "recommendation": "Enforce strong VNC authentication or tunnel through SSH."},
    ],
}


def run_vulnerability_scan(target: str, scan_type: str = "quick"):
    port_results = scan_ports(target, scan_type)
    if not port_results.get("success"):
        return port_results

    findings = []
    for open_port in port_results["openPorts"]:
        service = open_port["service"]
        vulns = SERVICE_VULN_DB.get(service, [])
        for v in vulns:
            findings.append({
                **v,
                "port": open_port["port"],
                "service": service,
            })

    # Deduplicate by CVE id, keep highest CVSS occurrence
    seen = {}
    for f in findings:
        if f["cve"] not in seen or f["cvss"] > seen[f["cve"]]["cvss"]:
            seen[f["cve"]] = f
    findings = sorted(seen.values(), key=lambda x: x["cvss"], reverse=True)

    severity_counts = {"Critical": 0, "High": 0, "Medium": 0, "Low": 0}
    for f in findings:
        if f["severity"] in severity_counts:
            severity_counts[f["severity"]] += 1

    # Overall risk score: weighted by severity counts, capped at 100
    risk_score = min(100, severity_counts["Critical"] * 25 + severity_counts["High"] * 15 +
                      severity_counts["Medium"] * 8 + severity_counts["Low"] * 3)

    if risk_score >= 70:
        risk_level = "Critical"
    elif risk_score >= 45:
        risk_level = "High"
    elif risk_score >= 20:
        risk_level = "Medium"
    elif risk_score > 0:
        risk_level = "Low"
    else:
        risk_level = "Minimal"

    return {
        "success": True,
        "hostname": port_results["hostname"],
        "ip": port_results["ip"],
        "openPorts": port_results["openPorts"],
        "servicesDetected": len(port_results["openPorts"]),
        "findings": findings,
        "severityCounts": severity_counts,
        "riskScore": risk_score,
        "riskLevel": risk_level,
        "durationSeconds": port_results["durationSeconds"],
    }
