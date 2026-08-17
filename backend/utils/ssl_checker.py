import ssl
import socket
import datetime


def _clean_hostname(target: str) -> str:
    target = target.strip()
    target = target.replace("https://", "").replace("http://", "")
    target = target.split("/")[0]
    target = target.split(":")[0]
    return target


def check_ssl(target: str, port: int = 443, timeout: float = 6.0):
    hostname = _clean_hostname(target)
    context = ssl.create_default_context()

    try:
        with socket.create_connection((hostname, port), timeout=timeout) as sock:
            with context.wrap_socket(sock, server_hostname=hostname) as ssock:
                cert = ssock.getpeercert()
                cipher = ssock.cipher()
                tls_version = ssock.version()
    except socket.gaierror:
        return {"success": False, "error": f"Could not resolve host '{hostname}'."}
    except ssl.SSLCertVerificationError as e:
        return {"success": False, "error": f"Certificate verification failed: {e.verify_message}"}
    except (socket.timeout, ConnectionRefusedError, OSError) as e:
        return {"success": False, "error": f"Connection failed: {str(e)}"}

    def _get_name(field):
        return {k: v for tup in cert.get(field, []) for (k, v) in tup}

    subject = _get_name("subject")
    issuer = _get_name("issuer")

    not_before = datetime.datetime.strptime(cert["notBefore"], "%b %d %H:%M:%S %Y %Z")
    not_after = datetime.datetime.strptime(cert["notAfter"], "%b %d %H:%M:%S %Y %Z")
    now = datetime.datetime.utcnow()
    days_remaining = (not_after - now).days

    if days_remaining < 0:
        status = "Expired"
    elif days_remaining <= 14:
        status = "Expiring Soon"
    else:
        status = "Valid"

    san_list = []
    for field_type, value in cert.get("subjectAltName", []):
        san_list.append(value)

    weak_tls = tls_version in ("TLSv1", "TLSv1.1", "SSLv3", "SSLv2")

    return {
        "success": True,
        "hostname": hostname,
        "commonName": subject.get("commonName", "N/A"),
        "organization": subject.get("organizationName", "N/A"),
        "issuer": issuer.get("organizationName", issuer.get("commonName", "N/A")),
        "issuerCommonName": issuer.get("commonName", "N/A"),
        "validFrom": not_before.strftime("%Y-%m-%d"),
        "validTo": not_after.strftime("%Y-%m-%d"),
        "daysRemaining": days_remaining,
        "status": status,
        "tlsVersion": tls_version,
        "weakProtocol": weak_tls,
        "cipherSuite": cipher[0] if cipher else "Unknown",
        "cipherProtocol": cipher[1] if cipher else "Unknown",
        "subjectAltNames": san_list[:15],
        "serialNumber": cert.get("serialNumber", "N/A"),
    }
