import math
import re

COMMON_PASSWORDS = {
    "123456", "password", "123456789", "12345678", "12345", "qwerty",
    "abc123", "password1", "111111", "123123", "letmein", "iloveyou",
    "admin", "welcome", "monkey", "login", "starwars", "dragon",
    "sunshine", "princess", "football", "shadow", "master", "freedom",
}

SEQUENTIAL_PATTERNS = ["0123456789", "abcdefghijklmnopqrstuvwxyz", "qwertyuiop", "asdfghjkl", "zxcvbnm"]


def _has_sequential_run(password_lower, run_len=4):
    for pattern in SEQUENTIAL_PATTERNS:
        for i in range(len(pattern) - run_len + 1):
            chunk = pattern[i:i + run_len]
            if chunk in password_lower or chunk[::-1] in password_lower:
                return True
    return False


def _has_repeated_chars(password, run_len=3):
    return bool(re.search(r"(.)\1{" + str(run_len - 1) + ",}", password))


def calculate_entropy(password):
    pool = 0
    if re.search(r"[a-z]", password):
        pool += 26
    if re.search(r"[A-Z]", password):
        pool += 26
    if re.search(r"[0-9]", password):
        pool += 10
    if re.search(r"[^a-zA-Z0-9]", password):
        pool += 33
    if pool == 0:
        return 0.0
    return round(len(password) * math.log2(pool), 2)


def estimate_crack_time(entropy_bits):
    # Assume 10 billion guesses/sec (modern offline GPU attack)
    guesses_per_sec = 1e10
    seconds = (2 ** entropy_bits) / guesses_per_sec
    if seconds < 1:
        return "Instantly"
    units = [
        ("centuries", 60 * 60 * 24 * 365 * 100),
        ("years", 60 * 60 * 24 * 365),
        ("days", 60 * 60 * 24),
        ("hours", 60 * 60),
        ("minutes", 60),
        ("seconds", 1),
    ]
    for label, unit_seconds in units:
        if seconds >= unit_seconds:
            value = seconds / unit_seconds
            if value > 1_000_000:
                return f"{value:.2e} {label}"
            return f"{value:.1f} {label}"
    return "Instantly"


def analyze_password(password):
    if not password:
        return {
            "score": 0, "label": "Empty", "entropy": 0, "crackTime": "Instantly",
            "checks": {}, "suggestions": ["Enter a password to analyze."],
        }

    password_lower = password.lower()
    length = len(password)

    checks = {
        "length12": length >= 12,
        "length8": length >= 8,
        "uppercase": bool(re.search(r"[A-Z]", password)),
        "lowercase": bool(re.search(r"[a-z]", password)),
        "digit": bool(re.search(r"[0-9]", password)),
        "symbol": bool(re.search(r"[^a-zA-Z0-9]", password)),
        "notCommon": password_lower not in COMMON_PASSWORDS,
        "noSequential": not _has_sequential_run(password_lower),
        "noRepeats": not _has_repeated_chars(password),
    }

    entropy = calculate_entropy(password)

    # Weighted scoring out of 100
    score = 0
    score += 20 if checks["length12"] else (10 if checks["length8"] else 0)
    score += 12 if checks["uppercase"] else 0
    score += 12 if checks["lowercase"] else 0
    score += 12 if checks["digit"] else 0
    score += 16 if checks["symbol"] else 0
    score += 10 if checks["notCommon"] else -20
    score += 9 if checks["noSequential"] else 0
    score += 9 if checks["noRepeats"] else 0
    score += min(int(entropy / 4), 20) if entropy else 0
    score = max(0, min(100, score))

    if score >= 85:
        label = "Very Strong"
    elif score >= 65:
        label = "Strong"
    elif score >= 45:
        label = "Moderate"
    elif score >= 25:
        label = "Weak"
    else:
        label = "Very Weak"

    suggestions = []
    if not checks["length12"]:
        suggestions.append("Use at least 12 characters for stronger protection.")
    if not checks["uppercase"]:
        suggestions.append("Add uppercase letters (A-Z).")
    if not checks["lowercase"]:
        suggestions.append("Add lowercase letters (a-z).")
    if not checks["digit"]:
        suggestions.append("Include at least one number.")
    if not checks["symbol"]:
        suggestions.append("Include a special character such as !@#$%^&*.")
    if not checks["notCommon"]:
        suggestions.append("This password is on common breach lists — avoid it entirely.")
    if not checks["noSequential"]:
        suggestions.append("Avoid sequential patterns like '1234' or 'qwerty'.")
    if not checks["noRepeats"]:
        suggestions.append("Avoid repeating the same character multiple times in a row.")
    if not suggestions:
        suggestions.append("Excellent! This password meets all recommended security criteria.")

    return {
        "score": score,
        "label": label,
        "entropy": entropy,
        "crackTime": estimate_crack_time(entropy),
        "checks": checks,
        "suggestions": suggestions,
        "length": length,
    }
