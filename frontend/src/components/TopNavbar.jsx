import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, Search, Bell, Sun, Moon, ChevronDown, LogOut, User as UserIcon } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { TOOLS } from "../utils/toolsConfig";

export default function TopNavbar({ onMenuClick }) {
  const { dark, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [showResults, setShowResults] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
  const searchRef = useRef(null);
  const profileRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setShowResults(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfile(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifs(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filteredTools = query
    ? TOOLS.filter((t) => t.name.toLowerCase().includes(query.toLowerCase()))
    : [];

  const initials = user?.fullName
    ? user.fullName.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase()
    : "CS";

  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 px-5 sm:px-8 py-4 bg-cream/80 dark:bg-ink/80 backdrop-blur-md border-b border-primary/10">
      <button onClick={onMenuClick} className="lg:hidden text-ink dark:text-cream">
        <Menu className="w-6 h-6" />
      </button>

      <div className="relative flex-1 max-w-md" ref={searchRef}>
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink/40 dark:text-cream/40" />
        <input
          value={query}
          onChange={(e) => { setQuery(e.target.value); setShowResults(true); }}
          onFocus={() => setShowResults(true)}
          placeholder="Search tools..."
          className="input-field pl-10 py-2.5 text-sm"
        />
        {showResults && filteredTools.length > 0 && (
          <div className="absolute top-full mt-2 w-full glass-card p-2 z-40">
            {filteredTools.map((tool) => (
              <button
                key={tool.key}
                onClick={() => { navigate(tool.path); setQuery(""); setShowResults(false); }}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-primary/10 text-left text-sm text-ink dark:text-cream"
              >
                <tool.icon className="w-4 h-4 text-primary" />
                {tool.name}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 sm:gap-3 ml-auto">
        <button onClick={toggleTheme} className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-primary/10 text-ink dark:text-cream transition-colors">
          {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifs(!showNotifs)}
            className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-primary/10 text-ink dark:text-cream transition-colors relative"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-accent rounded-full" />
          </button>
          {showNotifs && (
            <div className="absolute right-0 top-full mt-2 w-72 glass-card p-4 z-40">
              <p className="font-heading font-semibold text-sm mb-3">Threat Alerts</p>
              <p className="text-xs text-ink/60 dark:text-cream/60">
                Run a scan from any tool to see live threat alerts here based on your results.
              </p>
            </div>
          )}
        </div>

        <div className="relative" ref={profileRef}>
          <button onClick={() => setShowProfile(!showProfile)} className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl hover:bg-primary/10 transition-colors">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-xs font-bold">
              {initials}
            </div>
            <ChevronDown className="w-4 h-4 hidden sm:block text-ink/50 dark:text-cream/50" />
          </button>
          {showProfile && (
            <div className="absolute right-0 top-full mt-2 w-56 glass-card p-2 z-40">
              <div className="px-3 py-2 border-b border-primary/10 mb-1">
                <p className="text-sm font-semibold text-ink dark:text-cream truncate">{user?.fullName}</p>
                <p className="text-xs text-ink/50 dark:text-cream/50 truncate">{user?.email}</p>
              </div>
              <button
                onClick={() => { navigate("/dashboard/profile"); setShowProfile(false); }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-primary/10 text-sm text-left"
              >
                <UserIcon className="w-4 h-4" /> Profile & Settings
              </button>
              <button
                onClick={() => { logout(); navigate("/login"); }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-accent/10 text-sm text-left text-accent"
              >
                <LogOut className="w-4 h-4" /> Log Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
