import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Fish, Search, ShieldCheck, ShieldAlert, ShieldX, ShieldQuestion, Lock, Calendar } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";
import ToolHeader from "../components/ToolHeader";
import { Spinner } from "../components/Skeletons";

const VERDICT_CONFIG = {
  Safe: { icon: ShieldCheck, color: "text-primary", bg: "bg-primary/10" },
  "Likely Safe": { icon: ShieldQuestion, color: "text-primary-dark", bg: "bg-primary/10" },
  Suspicious: { icon: ShieldAlert, color: "text-amber-600", bg: "bg-amber-500/10" },
  Phishing: { icon: ShieldX, color: "text-accent", bg: "bg-accent/10" },
};

const FLAG_COLOR = { danger: "border-accent/30 bg-accent/5", warning: "border-amber-500/30 bg-amber-500/5", safe: "border-primary/30 bg-primary/5", info: "border-secondary/30 bg-secondary/5" };

export default function PhishingDetector() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleScan = async (e) => {
    e.preventDefault();
    if (!url.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const { data } = await api.post("/phishing/check", { url: url.trim() });
      setResult(data);
      toast.success("Analysis complete and saved to reports.");
    } catch (err) {
      const msg = err.response?.data?.error || "Could not analyze this URL.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const verdict = result ? VERDICT_CONFIG[result.verdict] || VERDICT_CONFIG.Suspicious : null;

  return (
    <div className="max-w-3xl">
      <ToolHeader icon={Fish} title="AI Phishing URL Detector" description="Score any URL for phishing risk using heuristic, AI-style analysis." />

      <div className="glass-card p-6 sm:p-8">
        <form onSubmit={handleScan} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ink/40 dark:text-cream/40" />
            <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Paste a suspicious URL..." className="input-field pl-11" />
          </div>
          <button type="submit" disabled={loading} className="btn-primary shrink-0">
            {loading ? <Spinner size={18} /> : <Fish className="w-4 h-4" />}
            {loading ? "Analyzing..." : "Analyze URL"}
          </button>
        </form>

        {error && (
          <div className="bg-accent/10 border border-accent/30 text-accent-dark dark:text-accent-light text-sm rounded-xl px-4 py-3 mt-5">{error}</div>
        )}

        <AnimatePresence>
          {result && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-8 space-y-6">
              <div className={`flex items-center gap-5 p-5 rounded-2xl ${verdict.bg}`}>
                <verdict.icon className={`w-10 h-10 ${verdict.color} shrink-0`} />
                <div>
                  <p className={`font-heading font-bold text-xl ${verdict.color}`}>{result.verdict}</p>
                  <p className="text-sm text-ink/60 dark:text-cream/60">
                    Risk score {result.riskScore}/100 · {result.confidence}% confidence
                  </p>
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                <div className="glass-card !shadow-none bg-primary/5 p-4">
                  <div className="flex items-center gap-2 text-xs text-ink/50 dark:text-cream/50 mb-1"><Lock className="w-3.5 h-3.5" /> HTTPS</div>
                  <p className="font-semibold text-sm text-ink dark:text-cream">{result.httpsUsed ? "Enabled" : "Not used"}</p>
                </div>
                <div className="glass-card !shadow-none bg-primary/5 p-4">
                  <div className="flex items-center gap-2 text-xs text-ink/50 dark:text-cream/50 mb-1"><ShieldCheck className="w-3.5 h-3.5" /> SSL Valid</div>
                  <p className="font-semibold text-sm text-ink dark:text-cream">{result.sslValid ? "Yes" : "No"}</p>
                </div>
                <div className="glass-card !shadow-none bg-primary/5 p-4">
                  <div className="flex items-center gap-2 text-xs text-ink/50 dark:text-cream/50 mb-1"><Calendar className="w-3.5 h-3.5" /> Domain Age</div>
                  <p className="font-semibold text-sm text-ink dark:text-cream">{result.domainAgeDays != null ? `${result.domainAgeDays} days` : "Unknown"}</p>
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold text-ink dark:text-cream mb-3">Analysis reasons</p>
                <div className="space-y-2">
                  {result.reasons.map((r, i) => (
                    <div key={i} className={`text-sm text-ink/80 dark:text-cream/80 rounded-xl border px-4 py-3 ${FLAG_COLOR[r.flag] || FLAG_COLOR.info}`}>
                      {r.text}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
