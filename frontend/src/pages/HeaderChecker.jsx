import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ListChecks, Search, Check, X, Globe } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";
import ToolHeader from "../components/ToolHeader";
import { Spinner } from "../components/Skeletons";

const GRADE_COLORS = {
  A: "text-primary bg-primary/10",
  B: "text-primary-dark bg-primary/10",
  C: "text-amber-600 bg-amber-500/10",
  D: "text-accent bg-accent/10",
  F: "text-accent-dark bg-accent/10",
};

export default function HeaderChecker() {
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
      const { data } = await api.post("/headers/check", { url: url.trim() });
      setResult(data);
      toast.success("Header scan complete and saved to reports.");
    } catch (err) {
      const msg = err.response?.data?.error || "Could not check headers.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <ToolHeader icon={ListChecks} title="Security Header Checker" description="Grade a website's HTTP response headers like CSP, HSTS, and X-Frame-Options." />

      <div className="glass-card p-6 sm:p-8">
        <form onSubmit={handleScan} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ink/40 dark:text-cream/40" />
            <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com" className="input-field pl-11" />
          </div>
          <button type="submit" disabled={loading} className="btn-primary shrink-0">
            {loading ? <Spinner size={18} /> : <ListChecks className="w-4 h-4" />}
            {loading ? "Scanning..." : "Check Headers"}
          </button>
        </form>

        {error && (
          <div className="bg-accent/10 border border-accent/30 text-accent-dark dark:text-accent-light text-sm rounded-xl px-4 py-3 mt-5">{error}</div>
        )}

        <AnimatePresence>
          {result && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-8 space-y-6">
              <div className="flex items-center gap-5 p-5 rounded-2xl bg-primary/5">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center font-heading font-bold text-2xl ${GRADE_COLORS[result.grade]}`}>
                  {result.grade}
                </div>
                <div>
                  <p className="font-heading font-bold text-lg text-ink dark:text-cream">Score: {result.score}/100</p>
                  <p className="text-sm text-ink/60 dark:text-cream/60 flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5" /> {result.finalUrl}
                  </p>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3 text-sm">
                <div className="glass-card !shadow-none bg-primary/5 p-3">
                  <span className="text-ink/50 dark:text-cream/50">Status Code: </span>
                  <span className="font-semibold text-ink dark:text-cream">{result.statusCode}</span>
                </div>
                <div className="glass-card !shadow-none bg-primary/5 p-3">
                  <span className="text-ink/50 dark:text-cream/50">Server: </span>
                  <span className="font-semibold text-ink dark:text-cream">{result.server}</span>
                </div>
              </div>

              <div className="space-y-2">
                {result.headers.map((h) => (
                  <div key={h.header} className={`rounded-xl p-4 border ${h.present ? "border-primary/20 bg-primary/5" : "border-accent/20 bg-accent/5"}`}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2">
                        {h.present ? <Check className="w-4 h-4 text-primary shrink-0" /> : <X className="w-4 h-4 text-accent shrink-0" />}
                        <span className="font-mono text-sm font-semibold text-ink dark:text-cream">{h.header}</span>
                      </div>
                    </div>
                    <p className="text-xs text-ink/60 dark:text-cream/60 mt-2 ml-6">{h.description}</p>
                    {h.value && <p className="text-xs font-mono text-primary-dark dark:text-primary-light mt-1 ml-6 break-all">{h.value}</p>}
                    {!h.present && h.recommendation && (
                      <p className="text-xs text-accent-dark dark:text-accent-light mt-1 ml-6"><strong>Fix:</strong> {h.recommendation}</p>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
