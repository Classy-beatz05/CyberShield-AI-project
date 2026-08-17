# CyberShield AI

A full-stack cybersecurity toolkit: password auditing, AES-256 file encryption, SSL/TLS inspection,
security header grading, port scanning, vulnerability mapping, and AI-style phishing URL detection —
all in one dashboard.

**Stack:** React 18 + Vite + Tailwind CSS + Framer Motion + Chart.js (frontend) · Flask + SQLAlchemy + SQLite (backend)

## Project Structure

```
cybershield-ai/
├── backend/          Flask REST API + SQLite database
│   ├── app.py        App factory & entry point
│   ├── config.py
│   ├── extensions.py
│   ├── models/        SQLAlchemy models (User, Report)
│   ├── routes/         Blueprints: auth, password, encrypt, scanners, reports, dashboard
│   └── utils/           Core engines: password analyzer, AES crypto, SSL/header/port/vuln
│                         scanners, phishing detector, JWT auth, report helper
└── frontend/          React + Vite SPA
    └── src/
        ├── pages/        14 pages (Landing, Dashboard, 7 tools, Reports, Profile, etc.)
        ├── components/   Reusable UI (Sidebar, TopNavbar, GlassCard, SeverityBadge, etc.)
        ├── layouts/       PublicLayout, DashboardLayout
        ├── context/        AuthContext, ThemeContext (dark mode)
        └── api/             Axios instance with JWT interceptor
```

## Prerequisites

- Python 3.10+
- Node.js 18+ and npm

## Setup

### 1. Backend (Flask API — runs on port 5000)

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

The SQLite database (`cybershield.db`) and all tables are created automatically on first run.

### 2. Frontend (React — runs on port 5173)

In a **second terminal**:

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**. The Vite dev server proxies all `/api/*` requests to the Flask
backend on port 5000 (see `frontend/vite.config.js`), so no extra CORS configuration is needed locally.

### 3. Create an account

Register a new account from the app UI — every scan you run is saved to your private report history,
tied to your account via JWT authentication.

## Environment Variables (optional)

Copy `backend/.env.example` to `backend/.env` to override the default (development) secret keys before
deploying anywhere beyond localhost. `python-dotenv` is included but `config.py` also works out of the box
with safe development defaults.

## Notes on the Security Tools

- **Password Strength Checker** — real Shannon entropy calculation, common-password/sequential-pattern
  detection, and a brute-force crack-time estimate.
- **AES File Encryptor** — AES-256-CBC with a PBKDF2 (200,000 iteration) key derived from your password;
  nothing is stored server-side, the encrypted/decrypted file streams straight back to your browser.
- **SSL/TLS Checker** — opens a real TLS handshake against the target host and reads the live certificate.
- **Security Header Checker** — issues a real HTTP(S) request and grades the response headers (A–F).
- **Port Scanner** — real TCP connect scans (quick = ~28 common ports, full = 1–1024 + common services).
  Only scan hosts you own or are explicitly authorized to test.
- **Vulnerability Scanner** — runs a port scan, then cross-references detected services against a curated
  CVE reference set (CVSS-scored) to produce a risk score.
- **AI Phishing URL Detector** — heuristic, rule-based scoring (TLD reputation, SSL validity, keyword
  detection, domain age via WHOIS when available, shorteners, IP-literal hosts, etc.).

## Production Build

```bash
cd frontend
npm run build      # outputs static assets to frontend/dist
```

Serve `frontend/dist` with any static host (or behind the Flask app / nginx), and point it at your deployed
Flask API. For production, run Flask behind a WSGI server such as Gunicorn instead of the built-in dev server,
and set strong values for `SECRET_KEY` / `JWT_SECRET_KEY`.
