import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { KeyRound, Eye, EyeOff, Check, X, Clock, Hash } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";
import ToolHeader from "../components/ToolHeader";

const CHECK_LABELS = {
  length12: "At least 12 characters",
  length8: "At least 8 characters",
  uppercase: "Contains uppercase letter",
  lowercase: "Contains lowercase letter",
  digit: "Contains a number",
  symbol: "Contains a special character",
  notCommon: "Not a commonly breached password",
  noSequential: "No sequential patterns",
  noRepeats: "No repeated characters",
};

const barColor = (score) => {
  if (score >= 85) return "bg-primary";
  if (score >= 65) return "bg-primary-light";
  if (score >= 45) return "bg-amber-500";
  if (score >= 25) return "bg-accent-light";
  return "bg-accent";
};

export default function PasswordChecker() {
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const analyze = useCallback(async (pwd) => {
    if (!pwd) { setResult(null); return; }
    setLoading(true);
    try {
      const { data } = await api.post("/password/check", { password: pwd, save: false });
      setResult(data);
    } catch {
      toast.error("Could not analyze password. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => analyze(password), 350);
    return () => clearTimeout(timer);
  }, [password, analyze]);

  const handleSaveReport = async () => {
    if (!password) return;
    try {
      await api.post("/password/check", { password, save: true });
      toast.success("Scan saved to your reports.");
    } catch {
      toast.error("Could not save report.");
    }
  };

  return (
    <div className="max-w-3xl">
      <ToolHeader icon={KeyRound} title="Password Strength Checker" description="Analyze entropy, crack time, and get real-time suggestions." />

      <div className="glass-card p-6 sm:p-8">
        <label className="text-sm font-medium text-ink/80 dark:text-cream/80 mb-2 block">Enter a password to test</label>
        <div className="relative">
          <input
            type={show ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Type a password..."
            className="input-field pr-12 text-lg font-mono"
            autoComplete="off"
            spellCheck={false}
          />
          <button onClick={() => setShow(!show)} className="absolute right-4 top-1/2 -translate-y-1/2 text-ink/40 dark:text-cream/40">
            {show ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>
        <p className="text-xs text-ink/40 dark:text-cream/40 mt-2">
          This password is analyzed locally in your session and is never stored unless you explicitly save the report.
        </p>

        <AnimatePresence>
          {result && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
              <div className="mt-8">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-ink dark:text-cream">{result.label}</span>
                  <span className="text-sm text-ink/50 dark:text-cream/50">{result.score}/100</span>
                </div>
                <div className="w-full h-3 rounded-full bg-primary/10 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${result.score}%` }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className={`h-full rounded-full ${barColor(result.score)}`}
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 mt-6">
                <div className="glass-card p-4 !shadow-none bg-primary/5">
                  <div className="flex items-center gap-2 text-xs text-ink/50 dark:text-cream/50 mb-1">
                    <Hash className="w-3.5 h-3.5" /> Entropy
                  </div>
                  <p className="font-heading font-bold text-xl text-ink dark:text-cream">{result.entropy} bits</p>
                </div>
                <div className="glass-card p-4 !shadow-none bg-primary/5">
                  <div className="flex items-center gap-2 text-xs text-ink/50 dark:text-cream/50 mb-1">
                    <Clock className="w-3.5 h-3.5" /> Estimated crack time
                  </div>
                  <p className="font-heading font-bold text-xl text-ink dark:text-cream">{result.crackTime}</p>
                </div>
              </div>

              <div className="mt-6">
                <p className="text-sm font-semibold text-ink dark:text-cream mb-3">Security checklist</p>
                <div className="grid sm:grid-cols-2 gap-2">
                  {Object.entries(result.checks || {}).map(([key, passed]) => (
                    <div key={key} className={`flex items-center gap-2 text-sm ${passed ? "text-ink/80 dark:text-cream/80" : "text-ink/40 dark:text-cream/40"}`}>
                      {passed ? <Check className="w-4 h-4 text-primary shrink-0" /> : <X className="w-4 h-4 text-accent/60 shrink-0" />}
                      {CHECK_LABELS[key] || key}
                    </div>
                  ))}
                </div>
              </div>

              {result.suggestions?.length > 0 && (
                <div className="mt-6 bg-cream-dark/40 dark:bg-white/5 rounded-xl p-4">
                  <p className="text-sm font-semibold text-ink dark:text-cream mb-2">Suggestions</p>
                  <ul className="space-y-1.5">
                    {result.suggestions.map((s, i) => (
                      <li key={i} className="text-sm text-ink/70 dark:text-cream/70 flex gap-2">
                        <span className="text-primary">•</span> {s}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <button onClick={handleSaveReport} className="btn-primary mt-6 w-full sm:w-auto">
                Save to Reports
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {loading && !result && <div className="mt-6 text-sm text-ink/50 dark:text-cream/50">Analyzing...</div>}
      </div>
    </div>
  );
}
