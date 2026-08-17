import {
  KeyRound, FileLock2, ShieldCheck, ListChecks, Radar, Bug, Fish,
} from "lucide-react";

export const TOOLS = [
  {
    key: "password",
    name: "Password Strength Checker",
    short: "Password Checker",
    description: "Audit password strength with entropy analysis and crack-time estimates.",
    path: "/dashboard/password-checker",
    icon: KeyRound,
    color: "from-primary to-primary-dark",
  },
  {
    key: "encrypt",
    name: "AES File Encryptor",
    short: "File Encryptor",
    description: "Encrypt or decrypt any file locally using military-grade AES-256.",
    path: "/dashboard/file-encryptor",
    icon: FileLock2,
    color: "from-secondary to-secondary-dark",
  },
  {
    key: "ssl",
    name: "SSL/TLS Certificate Checker",
    short: "SSL Checker",
    description: "Inspect certificate issuer, validity window, and TLS protocol strength.",
    path: "/dashboard/ssl-checker",
    icon: ShieldCheck,
    color: "from-primary to-secondary",
  },
  {
    key: "headers",
    name: "Security Header Checker",
    short: "Header Checker",
    description: "Grade a website's HTTP security headers like CSP and HSTS.",
    path: "/dashboard/header-checker",
    icon: ListChecks,
    color: "from-secondary to-primary-dark",
  },
  {
    key: "portscan",
    name: "Port Scanner",
    short: "Port Scanner",
    description: "Discover open TCP ports and exposed services on any host.",
    path: "/dashboard/port-scanner",
    icon: Radar,
    color: "from-accent to-accent-dark",
  },
  {
    key: "vulnscan",
    name: "Vulnerability Scanner",
    short: "Vuln Scanner",
    description: "Map exposed services to known CVEs with CVSS severity scoring.",
    path: "/dashboard/vulnerability-scanner",
    icon: Bug,
    color: "from-accent-dark to-accent",
  },
  {
    key: "phishing",
    name: "AI Phishing URL Detector",
    short: "Phishing Detector",
    description: "Score any URL for phishing risk using AI-style heuristic analysis.",
    path: "/dashboard/phishing-detector",
    icon: Fish,
    color: "from-primary-dark to-accent",
  },
];

export const SEVERITY_STYLES = {
  Critical: { text: "text-accent-dark", bg: "bg-accent/10", ring: "ring-accent/30", dot: "bg-accent-dark" },
  High: { text: "text-accent", bg: "bg-accent/10", ring: "ring-accent/20", dot: "bg-accent" },
  Medium: { text: "text-amber-600", bg: "bg-amber-500/10", ring: "ring-amber-500/20", dot: "bg-amber-500" },
  Low: { text: "text-primary", bg: "bg-primary/10", ring: "ring-primary/20", dot: "bg-primary" },
  Info: { text: "text-secondary", bg: "bg-secondary/10", ring: "ring-secondary/20", dot: "bg-secondary" },
};
