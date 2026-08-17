import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard, FileText, User, ShieldCheck, X, LogOut,
} from "lucide-react";
import { TOOLS } from "../utils/toolsConfig";
import { useAuth } from "../context/AuthContext";

export default function Sidebar({ open, onClose }) {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
      isActive
        ? "bg-primary text-white shadow-md"
        : "text-ink/70 dark:text-cream/70 hover:bg-primary/10 hover:text-primary"
    }`;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const content = (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-2 mb-8">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <span className="font-heading font-bold text-lg text-ink dark:text-cream">CyberShield</span>
        </div>
        <button onClick={onClose} className="lg:hidden text-ink/60 dark:text-cream/60">
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto space-y-1 pr-1">
        <p className="section-label px-4 mb-2">Overview</p>
        <NavLink to="/dashboard" end className={linkClass} onClick={onClose}>
          <LayoutDashboard className="w-4.5 h-4.5" style={{ width: 18, height: 18 }} />
          Dashboard
        </NavLink>

        <p className="section-label px-4 mt-6 mb-2">Security Tools</p>
        {TOOLS.map((tool) => (
          <NavLink key={tool.key} to={tool.path} className={linkClass} onClick={onClose}>
            <tool.icon style={{ width: 18, height: 18 }} />
            {tool.short}
          </NavLink>
        ))}

        <p className="section-label px-4 mt-6 mb-2">Account</p>
        <NavLink to="/dashboard/reports" className={linkClass} onClick={onClose}>
          <FileText style={{ width: 18, height: 18 }} />
          Reports
        </NavLink>
        <NavLink to="/dashboard/profile" className={linkClass} onClick={onClose}>
          <User style={{ width: 18, height: 18 }} />
          Profile & Settings
        </NavLink>
      </nav>

      <button
        onClick={handleLogout}
        className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-accent hover:bg-accent/10 transition-colors mt-4"
      >
        <LogOut style={{ width: 18, height: 18 }} />
        Log Out
      </button>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-72 shrink-0 h-screen sticky top-0 px-4 py-6 border-r border-primary/10 bg-cream-light/60 dark:bg-ink-light/40 backdrop-blur-sm">
        {content}
      </aside>

      {/* Mobile sidebar */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={onClose} />
          <motion.aside
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            transition={{ type: "tween", duration: 0.25 }}
            className="absolute left-0 top-0 h-full w-72 bg-cream dark:bg-ink px-4 py-6 shadow-glass-lg"
          >
            {content}
          </motion.aside>
        </div>
      )}
    </>
  );
}
