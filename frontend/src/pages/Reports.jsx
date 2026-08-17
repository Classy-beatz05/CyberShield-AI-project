import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileText, Search, Trash2, Download, X, ChevronDown } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";
import ToolHeader from "../components/ToolHeader";
import SeverityBadge from "../components/SeverityBadge";
import EmptyState from "../components/EmptyState";
import { SkeletonTableRow } from "../components/Skeletons";
import { TOOLS } from "../utils/toolsConfig";

const TOOL_NAMES = ["All", ...TOOLS.map((t) => t.name)];
const SEVERITIES = ["All", "Critical", "High", "Medium", "Low", "Info"];

export default function Reports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [toolFilter, setToolFilter] = useState("All");
  const [severityFilter, setSeverityFilter] = useState("All");
  const [selected, setSelected] = useState([]);
  const [expandedId, setExpandedId] = useState(null);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (toolFilter !== "All") params.tool = toolFilter;
      if (severityFilter !== "All") params.severity = severityFilter;
      const { data } = await api.get("/reports", { params });
      setReports(data.reports);
    } catch {
      toast.error("Could not load reports.");
    } finally {
      setLoading(false);
    }
  }, [search, toolFilter, severityFilter]);

  useEffect(() => {
    const timer = setTimeout(fetchReports, 300);
    return () => clearTimeout(timer);
  }, [fetchReports]);

  const handleDelete = async (id) => {
    try {
      await api.delete(`/reports/${id}`);
      setReports((prev) => prev.filter((r) => r.id !== id));
      toast.success("Report deleted.");
    } catch {
      toast.error("Could not delete report.");
    }
  };

  const handleBulkDelete = async () => {
    if (selected.length === 0) return;
    try {
      await api.post("/reports/bulk-delete", { ids: selected });
      setReports((prev) => prev.filter((r) => !selected.includes(r.id)));
      setSelected([]);
      toast.success(`${selected.length} report(s) deleted.`);
    } catch {
      toast.error("Could not delete reports.");
    }
  };

  const handleDownloadPdf = async (id) => {
    try {
      const response = await api.get(`/reports/${id}/pdf`, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const a = document.createElement("a");
      a.href = url;
      a.download = `CyberShield_Report_${id}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error("Could not generate PDF report.");
    }
  };

  const toggleSelect = (id) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div>
      <ToolHeader icon={FileText} title="Reports" description="View, search, and manage the full history of your security scans." />

      <div className="glass-card p-5 sm:p-6 mb-6">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ink/40 dark:text-cream/40" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by target..." className="input-field pl-11" />
          </div>
          <div className="relative">
            <select value={toolFilter} onChange={(e) => setToolFilter(e.target.value)} className="input-field appearance-none pr-9 cursor-pointer">
              {TOOL_NAMES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink/40 dark:text-cream/40 pointer-events-none" />
          </div>
          <div className="relative">
            <select value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)} className="input-field appearance-none pr-9 cursor-pointer">
              {SEVERITIES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink/40 dark:text-cream/40 pointer-events-none" />
          </div>
        </div>

        {selected.length > 0 && (
          <div className="flex items-center justify-between mt-4 bg-accent/10 rounded-xl px-4 py-2.5">
            <span className="text-sm text-accent-dark dark:text-accent-light font-medium">{selected.length} selected</span>
            <button onClick={handleBulkDelete} className="text-sm font-semibold text-accent flex items-center gap-1.5 hover:underline">
              <Trash2 className="w-4 h-4" /> Delete selected
            </button>
          </div>
        )}
      </div>

      <div className="glass-card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-primary/10 text-left">
                <th className="px-4 py-3 w-10"></th>
                <th className="px-4 py-3 font-semibold text-ink dark:text-cream">Tool</th>
                <th className="px-4 py-3 font-semibold text-ink dark:text-cream">Target</th>
                <th className="px-4 py-3 font-semibold text-ink dark:text-cream">Severity</th>
                <th className="px-4 py-3 font-semibold text-ink dark:text-cream">Score</th>
                <th className="px-4 py-3 font-semibold text-ink dark:text-cream">Date</th>
                <th className="px-4 py-3 font-semibold text-ink dark:text-cream text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => <SkeletonTableRow key={i} cols={7} />)
              ) : reports.length === 0 ? (
                <tr><td colSpan={7}><EmptyState icon={FileText} title="No reports found" text="Run a scan from any tool to see it appear here." /></td></tr>
              ) : (
                reports.map((r) => (
                  <React.Fragment key={r.id}>
                    <tr
                      className="border-t border-primary/10 hover:bg-primary/5 cursor-pointer"
                      onClick={() => setExpandedId(expandedId === r.id ? null : r.id)}
                    >
                      <td className="px-4 py-4" onClick={(e) => e.stopPropagation()}>
                        <input type="checkbox" checked={selected.includes(r.id)} onChange={() => toggleSelect(r.id)} className="w-4 h-4 accent-primary rounded" />
                      </td>
                      <td className="px-4 py-4 font-medium text-ink dark:text-cream whitespace-nowrap">{r.tool}</td>
                      <td className="px-4 py-4 text-ink/70 dark:text-cream/70 max-w-[180px] truncate">{r.target}</td>
                      <td className="px-4 py-4"><SeverityBadge severity={r.severity} /></td>
                      <td className="px-4 py-4 font-semibold text-ink dark:text-cream">{r.score}/100</td>
                      <td className="px-4 py-4 text-ink/50 dark:text-cream/50 whitespace-nowrap text-xs">{new Date(r.createdAt).toLocaleString()}</td>
                      <td className="px-4 py-4" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-2">
                          <button onClick={() => handleDownloadPdf(r.id)} className="p-2 rounded-lg hover:bg-primary/10 text-primary" title="Download PDF">
                            <Download className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDelete(r.id)} className="p-2 rounded-lg hover:bg-accent/10 text-accent" title="Delete">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                    <AnimatePresence>
                      {expandedId === r.id && (
                        <tr>
                          <td colSpan={7} className="bg-primary/5 px-6 py-4">
                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
                              <p className="text-sm text-ink/70 dark:text-cream/70 mb-2">{r.summary}</p>
                              <pre className="text-xs bg-white/60 dark:bg-black/20 rounded-lg p-3 overflow-x-auto text-ink/60 dark:text-cream/60 max-h-48">
                                {JSON.stringify(r.details, null, 2)}
                              </pre>
                            </motion.div>
                          </td>
                        </tr>
                      )}
                    </AnimatePresence>
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
