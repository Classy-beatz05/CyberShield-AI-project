import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Doughnut, Line } from "react-chartjs-2";
import {
  Chart as ChartJS, ArcElement, Tooltip, Legend, LineElement, PointElement, CategoryScale, LinearScale, Filler,
} from "chart.js";
import { AlertTriangle, Activity, FileText, ArrowRight, TrendingUp, Zap } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { TOOLS } from "../utils/toolsConfig";
import ScoreRing from "../components/ScoreRing";
import SeverityBadge from "../components/SeverityBadge";
import EmptyState from "../components/EmptyState";
import { SkeletonCard } from "../components/Skeletons";

ChartJS.register(ArcElement, Tooltip, Legend, LineElement, PointElement, CategoryScale, LinearScale, Filler);

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const { data } = await api.get("/dashboard/summary");
        setSummary(data);
      } catch {
        setSummary(null);
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  const severityBreakdown = summary?.severityBreakdown || { Critical: 0, High: 0, Medium: 0, Low: 0, Info: 0 };
  const doughnutData = {
    labels: Object.keys(severityBreakdown),
    datasets: [{
      data: Object.values(severityBreakdown),
      backgroundColor: ["#BD4444", "#D25F5F", "#D4A24C", "#73976A", "#677E61"],
      borderWidth: 0,
    }],
  };

  const activityTrend = {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Today"],
    datasets: [{
      label: "Scans",
      data: [2, 4, 3, 6, 5, 3, summary?.totalScans ? Math.min(8, summary.totalScans) : 0],
      borderColor: "#73976A",
      backgroundColor: "rgba(115, 151, 106, 0.15)",
      fill: true,
      tension: 0.4,
      pointRadius: 3,
    }],
  };

  return (
    <div className="pb-10">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="font-heading font-bold text-2xl sm:text-3xl text-ink dark:text-cream">
          Welcome back, {user?.fullName?.split(" ")[0] || "there"} 👋
        </h1>
        <p className="text-sm text-ink/60 dark:text-cream/60 mt-1">Here's your security overview for today.</p>
      </motion.div>

      {/* Top widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Overall Security Score */}
        <div className="glass-card p-6 flex items-center gap-6 lg:col-span-1">
          {loading ? <div className="skeleton w-32 h-32 rounded-full" /> : (
            <ScoreRing score={summary?.overallScore ?? 100} sublabel="/ 100" />
          )}
          <div>
            <p className="section-label">Security Score</p>
            <p className="text-sm text-ink/60 dark:text-cream/60 mt-2 leading-relaxed">
              Based on your {summary?.totalScans ?? 0} most recent scans across all tools.
            </p>
          </div>
        </div>

        {/* Severity breakdown chart */}
        <div className="glass-card p-6">
          <p className="section-label mb-4">Findings by Severity</p>
          {loading ? <div className="skeleton h-40 w-full" /> : (
            Object.values(severityBreakdown).every((v) => v === 0) ? (
              <div className="h-40 flex items-center justify-center text-sm text-ink/50 dark:text-cream/50">No scans yet</div>
            ) : (
              <div className="h-40"><Doughnut data={doughnutData} options={{ maintainAspectRatio: false, plugins: { legend: { position: "right", labels: { boxWidth: 10, font: { size: 11 } } } } }} /></div>
            )
          )}
        </div>

        {/* Activity trend */}
        <div className="glass-card p-6">
          <p className="section-label mb-4 flex items-center gap-2"><TrendingUp className="w-3.5 h-3.5" /> Weekly Activity</p>
          {loading ? <div className="skeleton h-40 w-full" /> : (
            <div className="h-40"><Line data={activityTrend} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { stepSize: 2 } } } }} /></div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="glass-card p-6 mb-6">
        <p className="section-label mb-4 flex items-center gap-2"><Zap className="w-3.5 h-3.5" /> Quick Actions</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {TOOLS.map((tool) => (
            <Link key={tool.key} to={tool.path} className="flex flex-col items-center gap-2 p-4 rounded-xl hover:bg-primary/10 transition-colors group">
              <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${tool.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                <tool.icon className="w-5 h-5 text-white" />
              </div>
              <span className="text-xs font-medium text-center text-ink/70 dark:text-cream/70">{tool.short}</span>
            </Link>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Threat Alerts */}
        <div className="glass-card p-6 lg:col-span-1">
          <div className="flex items-center justify-between mb-4">
            <p className="section-label flex items-center gap-2"><AlertTriangle className="w-3.5 h-3.5 text-accent" /> Threat Alerts</p>
          </div>
          {loading ? (
            <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="skeleton h-12 w-full" />)}</div>
          ) : summary?.threatAlerts?.length ? (
            <div className="space-y-3">
              {summary.threatAlerts.map((alert) => (
                <div key={alert.id} className="flex items-start justify-between gap-3 p-3 rounded-xl bg-accent/5 border border-accent/10">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink dark:text-cream truncate">{alert.tool}</p>
                    <p className="text-xs text-ink/50 dark:text-cream/50 truncate">{alert.target}</p>
                  </div>
                  <SeverityBadge severity={alert.severity} />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon={AlertTriangle} title="No active threats" text="Run a scan to check for security issues." />
          )}
        </div>

        {/* Recent Activity */}
        <div className="glass-card p-6 lg:col-span-1">
          <p className="section-label mb-4 flex items-center gap-2"><Activity className="w-3.5 h-3.5" /> Recent Activity</p>
          {loading ? (
            <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="skeleton h-12 w-full" />)}</div>
          ) : summary?.recentActivity?.length ? (
            <div className="space-y-3">
              {summary.recentActivity.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 p-3 rounded-xl hover:bg-primary/5 transition-colors">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink dark:text-cream truncate">{item.tool}</p>
                    <p className="text-xs text-ink/50 dark:text-cream/50">{new Date(item.createdAt).toLocaleString()}</p>
                  </div>
                  <SeverityBadge severity={item.severity} />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon={Activity} title="No activity yet" text="Your scan history will appear here." />
          )}
        </div>

        {/* Recent Reports */}
        <div className="glass-card p-6 lg:col-span-1">
          <div className="flex items-center justify-between mb-4">
            <p className="section-label flex items-center gap-2"><FileText className="w-3.5 h-3.5" /> Recent Reports</p>
            <Link to="/dashboard/reports" className="text-xs font-semibold text-primary flex items-center gap-1 hover:underline">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {loading ? (
            <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="skeleton h-12 w-full" />)}</div>
          ) : summary?.recentReports?.length ? (
            <div className="space-y-3">
              {summary.recentReports.map((r) => (
                <Link key={r.id} to="/dashboard/reports" className="flex items-center justify-between gap-3 p-3 rounded-xl hover:bg-primary/5 transition-colors">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink dark:text-cream truncate">{r.target}</p>
                    <p className="text-xs text-ink/50 dark:text-cream/50">{r.tool}</p>
                  </div>
                  <span className="text-xs font-semibold text-primary">{r.score}/100</span>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState icon={FileText} title="No reports yet" text="Reports from your scans will be saved here." />
          )}
        </div>
      </div>

      {/* Tool cards */}
      <p className="section-label mb-4">All Security Tools</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
          : TOOLS.map((tool, i) => (
            <motion.div key={tool.key} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Link to={tool.path} className="glass-card p-6 flex flex-col h-full group">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${tool.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <tool.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-heading font-semibold text-ink dark:text-cream mb-2">{tool.name}</h3>
                <p className="text-sm text-ink/60 dark:text-cream/60 leading-relaxed flex-1">{tool.description}</p>
                <span className="text-sm font-semibold text-primary flex items-center gap-1 mt-4 group-hover:gap-2 transition-all">
                  Open tool <ArrowRight className="w-4 h-4" />
                </span>
              </Link>
            </motion.div>
          ))}
      </div>
    </div>
  );
}
