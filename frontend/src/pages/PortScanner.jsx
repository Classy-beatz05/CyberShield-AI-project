import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Radar, Search, Download, Clock, Wifi } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";
import ToolHeader from "../components/ToolHeader";
import { Spinner } from "../components/Skeletons";

export default function PortScanner() {
  const [target, setTarget] = useState("");
  const [scanType, setScanType] = useState("quick");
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
      const { data } = await api.post("/portscan/run", { target: target.trim(), scanType });
      setResult(data);
      toast.success(`Scan complete: ${data.openCount} open port(s) found.`);
    } catch (err) {
      const msg = err.response?.data?.error || "Scan failed. Please check the target and try again.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const exportCsv = () => {
    if (!result) return;
    const rows = [["Port", "Service", "Status", "Banner"]];
    result.openPorts.forEach((p) => rows.push([p.port, p.service, "Open", p.banner || ""]));
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `portscan_${result.hostname}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-3xl">
      <ToolHeader icon={Radar} title="Port Scanner" description="Discover open TCP ports and exposed services on any host you own or are authorized to test." />

      <div className="glass-card p-6 sm:p-8">
        <form onSubmit={handleScan} className="space-y-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ink/40 dark:text-cream/40" />
            <input value={target} onChange={(e) => setTarget(e.target.value)} placeholder="IP address or domain (e.g. scanme.example.com)" className="input-field pl-11" />
          </div>

          <div className="flex items-center gap-4">
            <div className="flex gap-2 bg-primary/5 p-1.5 rounded-xl">
              <button type="button" onClick={() => setScanType("quick")} className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${scanType === "quick" ? "bg-primary text-white shadow-md" : "text-ink/60 dark:text-cream/60"}`}>
                Quick Scan
              </button>
              <button type="button" onClick={() => setScanType("full")} className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${scanType === "full" ? "bg-primary text-white shadow-md" : "text-ink/60 dark:text-cream/60"}`}>
                Full Scan
              </button>
            </div>
            <p className="text-xs text-ink/40 dark:text-cream/40">
              {scanType === "quick" ? "~28 common ports" : "Ports 1–1024 plus common services"}
            </p>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full sm:w-auto">
            {loading ? <Spinner size={18} /> : <Radar className="w-4 h-4" />}
            {loading ? "Scanning ports..." : "Start Scan"}
          </button>
        </form>

        {error && (
          <div className="bg-accent/10 border border-accent/30 text-accent-dark dark:text-accent-light text-sm rounded-xl px-4 py-3 mt-5">{error}</div>
        )}

        <AnimatePresence>
          {result && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-8">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div className="flex items-center gap-4 text-sm">
                  <span className="flex items-center gap-1.5 text-ink/60 dark:text-cream/60"><Wifi className="w-4 h-4" /> {result.ip}</span>
                  <span className="flex items-center gap-1.5 text-ink/60 dark:text-cream/60"><Clock className="w-4 h-4" /> {result.durationSeconds}s</span>
                  <span className="font-semibold text-primary">{result.openCount} open / {result.portsScanned} scanned</span>
                </div>
                <button onClick={exportCsv} className="btn-secondary text-sm px-4 py-2">
                  <Download className="w-4 h-4" /> Export CSV
                </button>
              </div>

              {result.openPorts.length === 0 ? (
                <div className="text-center py-10 text-sm text-ink/50 dark:text-cream/50">No open ports detected. This host looks well-secured.</div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-primary/10">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-primary/10 text-left">
                        <th className="px-4 py-3 font-semibold text-ink dark:text-cream">Port</th>
                        <th className="px-4 py-3 font-semibold text-ink dark:text-cream">Service</th>
                        <th className="px-4 py-3 font-semibold text-ink dark:text-cream">Status</th>
                        <th className="px-4 py-3 font-semibold text-ink dark:text-cream">Banner</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.openPorts.map((p) => (
                        <tr key={p.port} className="border-t border-primary/10 hover:bg-primary/5">
                          <td className="px-4 py-3 font-mono font-semibold text-ink dark:text-cream">{p.port}</td>
                          <td className="px-4 py-3 text-ink/80 dark:text-cream/80">{p.service}</td>
                          <td className="px-4 py-3">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary">
                              <span className="w-1.5 h-1.5 rounded-full bg-primary" /> Open
                            </span>
                          </td>
                          <td className="px-4 py-3 text-ink/50 dark:text-cream/50 font-mono text-xs truncate max-w-[200px]">{p.banner || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
