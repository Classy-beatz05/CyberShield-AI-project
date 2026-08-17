import React, { useState, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, Menu, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const LINKS = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-cream/80 dark:bg-ink/80 backdrop-blur-md shadow-glass" : "bg-transparent"
      }`}
    >
      <nav className="max-w-7xl mx-auto px-5 sm:px-8 h-18 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-md group-hover:shadow-glow transition-all">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <span className="font-heading font-bold text-xl text-ink dark:text-cream">
            CyberShield <span className="text-primary">AI</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `font-medium text-sm transition-colors ${
                  isActive ? "text-primary" : "text-ink/70 dark:text-cream/70 hover:text-primary"
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <button onClick={() => navigate("/dashboard")} className="btn-primary text-sm px-5 py-2.5">
              Go to Dashboard
            </button>
          ) : (
            <>
              <button onClick={() => navigate("/login")} className="btn-secondary text-sm px-5 py-2.5">
                Log In
              </button>
              <button onClick={() => navigate("/register")} className="btn-primary text-sm px-5 py-2.5">
                Get Started Free
              </button>
            </>
          )}
        </div>

        <button className="md:hidden text-ink dark:text-cream" onClick={() => setOpen(!open)}>
          {open ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden bg-cream dark:bg-ink border-t border-primary/10"
          >
            <div className="flex flex-col px-5 py-4 gap-4">
              {LINKS.map((link) => (
                <NavLink key={link.to} to={link.to} onClick={() => setOpen(false)} className="font-medium text-ink dark:text-cream">
                  {link.label}
                </NavLink>
              ))}
              <div className="flex flex-col gap-3 pt-2">
                {isAuthenticated ? (
                  <button onClick={() => { setOpen(false); navigate("/dashboard"); }} className="btn-primary w-full">
                    Go to Dashboard
                  </button>
                ) : (
                  <>
                    <button onClick={() => { setOpen(false); navigate("/login"); }} className="btn-secondary w-full">
                      Log In
                    </button>
                    <button onClick={() => { setOpen(false); navigate("/register"); }} className="btn-primary w-full">
                      Get Started Free
                    </button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
