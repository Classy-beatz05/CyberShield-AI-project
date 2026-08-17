import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, Search, CheckCircle2, AlertTriangle, XCircle, Calendar, Building2, Fingerprint } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";
import ToolHeader from "../components/ToolHeader";
import { Spinner } from "../components/Skeletons";

const STATUS_CONFIG = {
  Valid: { icon: CheckCircle2, color: "text-primary", bg: "bg-primary/10" },
  "Expiring Soon": { icon: AlertTriangle, color: "text-amber-600", bg: "bg-amber-500/10" },
  Expired: { icon: XCircle, color: "text-accent", bg: "bg-accent/10" },
};

export default function SSLChecker() {
  const [target, setTarget] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleScan = async (e) => {
    e.preventDefault();
    if (!target.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const { data } = await api.post("/ssl/check", { target: target.trim() });
      setResult(data);
      toast.success("SSL scan complete and saved to reports.");
    } catch (err) {
      const msg = err.response?.data?.error || "Could not check SSL certificate.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const statusInfo = result ? STATUS_CONFIG[result.status] || STATUS_CONFIG.Valid : null;

  return (
    <div className="max-w-3xl">
      <ToolHeader icon={ShieldCheck} title="SSL/TLS Certificate Checker" description="Inspect a domain's certificate chain, expiry, and TLS protocol strength." />

      <div className="glass-card p-6 sm:p-8">
        <form onSubmit={handleScan} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ink/40 dark:text-cream/40" />
            <input
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              placeholder="example.com"
              className="input-field pl-11"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary shrink-0">
            {loading ? <Spinner size={18} /> : <ShieldCheck className="w-4 h-4" />}
            {loading ? "Scanning..." : "Check Certificate"}
          </button>
        </form>

        {error && (
          <div className="bg-accent/10 border border-accent/30 text-accent-dark dark:text-accent-light text-sm rounded-xl px-4 py-3 mt-5">
            {error}
          </div>
        )}

        <AnimatePresence>
          {result && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-8 space-y-6">
              <div className={`flex items-center gap-4 p-5 rounded-2xl ${statusInfo.bg}`}>
                <statusInfo.icon className={`w-9 h-9 ${statusInfo.color} shrink-0`} />
                <div>
                  <p className={`font-heading font-bold text-lg ${statusInfo.color}`}>{result.status}</p>
                  <p className="text-sm text-ink/60 dark:text-cream/60">
                    {result.daysRemaining >= 0 ? `${result.daysRemaining} days remaining` : `Expired ${Math.abs(result.daysRemaining)} days ago`}
                  </p>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  { icon: Building2, label: "Issued To", value: result.commonName },
                  { icon: Building2, label: "Issued By", value: result.issuer },
                  { icon: Calendar, label: "Valid From", value: result.validFrom },
                  { icon: Calendar, label: "Valid To", value: result.validTo },
                  { icon: ShieldCheck, label: "TLS Version", value: result.tlsVersion },
                  { icon: Fingerprint, label: "Cipher Suite", value: result.cipherSuite },
                ].map((item) => (
                  <div key={item.label} className="glass-card !shadow-none bg-primary/5 p-4">
                    <div className="flex items-center gap-2 text-xs text-ink/50 dark:text-cream/50 mb-1">
                      <item.icon className="w-3.5 h-3.5" /> {item.label}
                    </div>
                    <p className="font-medium text-sm text-ink dark:text-cream break-all">{item.value}</p>
                  </div>
                ))}
              </div>

              {result.weakProtocol && (
                <div className="bg-accent/10 border border-accent/30 rounded-xl px-4 py-3 text-sm text-accent-dark dark:text-accent-light flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  This server supports a weak or deprecated TLS protocol version. Upgrade to TLS 1.2 or higher.
                </div>
              )}

              {result.subjectAltNames?.length > 0 && (
                <div>
                  <p className="text-sm font-semibold text-ink dark:text-cream mb-2">Subject Alternative Names</p>
                  <div className="flex flex-wrap gap-2">
                    {result.subjectAltNames.map((san) => (
                      <span key={san} className="text-xs bg-primary/10 text-primary-dark dark:text-primary-light px-3 py-1.5 rounded-full font-medium">{san}</span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
