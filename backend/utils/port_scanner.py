import socket
import concurrent.futures
import time

COMMON_PORTS = {
    21: "FTP", 22: "SSH", 23: "Telnet", 25: "SMTP", 53: "DNS",
    80: "HTTP", 110: "POP3", 111: "RPCBind", 135: "MSRPC", 139: "NetBIOS",
    143: "IMAP", 443: "HTTPS", 445: "SMB", 465: "SMTPS", 587: "SMTP-Sub",
    993: "IMAPS", 995: "POP3S", 1433: "MSSQL", 1521: "Oracle DB",
    3306: "MySQL", 3389: "RDP", 5432: "PostgreSQL", 5900: "VNC",
    6379: "Redis", 8080: "HTTP-Alt", 8443: "HTTPS-Alt", 9200: "Elasticsearch",
    27017: "MongoDB",
}

QUICK_SCAN_PORTS = list(COMMON_PORTS.keys())
FULL_SCAN_PORTS = list(range(1, 1025)) + list(COMMON_PORTS.keys())


def _resolve(target):
    hostname = target.strip().replace("https://", "").replace("http://", "").split("/")[0].split(":")[0]
    return hostname, socket.gethostbyname(hostname)


def _scan_port(ip, port, timeout=0.6):
    sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    sock.settimeout(timeout)
    try:
        result = sock.connect_ex((ip, port))
        is_open = result == 0
        service = COMMON_PORTS.get(port, "Unknown")
        banner = None
        if is_open:
            try:
                sock.settimeout(0.4)
                banner = sock.recv(128).decode(errors="ignore").strip() or None
            except Exception:
                banner = None
        return {"port": port, "open": is_open, "service": service, "banner": banner}
    except Exception:
        return {"port": port, "open": False, "service": COMMON_PORTS.get(port, "Unknown"), "banner": None}
    finally:
        sock.close()


def scan_ports(target: str, scan_type: str = "quick"):
    try:
        hostname, ip = _resolve(target)
    except socket.gaierror:
        return {"success": False, "error": f"Could not resolve host '{target}'."}

    ports = QUICK_SCAN_PORTS if scan_type == "quick" else FULL_SCAN_PORTS
    started = time.time()
    open_ports = []

    max_workers = 80 if scan_type == "quick" else 150
    with concurrent.futures.ThreadPoolExecutor(max_workers=max_workers) as executor:
        futures = [executor.submit(_scan_port, ip, port) for port in ports]
        for future in concurrent.futures.as_completed(futures):
            res = future.result()
            if res["open"]:
                open_ports.append(res)

    open_ports.sort(key=lambda x: x["port"])
    duration = round(time.time() - started, 2)

    return {
        "success": True,
        "hostname": hostname,
        "ip": ip,
        "scanType": scan_type,
        "portsScanned": len(ports),
        "openPorts": open_ports,
        "openCount": len(open_ports),
        "durationSeconds": duration,
    }
