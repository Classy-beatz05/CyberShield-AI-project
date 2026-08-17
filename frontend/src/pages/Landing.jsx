import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ShieldCheck, ArrowRight, Lock, Radar, Fish, Zap, CheckCircle2, Sparkles,
} from "lucide-react";
import { TOOLS } from "../utils/toolsConfig";

const STATS = [
  { value: "7", label: "Security Tools" },
  { value: "50K+", label: "Scans Completed" },
  { value: "99.9%", label: "Uptime SLA" },
  { value: "256-bit", label: "AES Encryption" },
];

const HIGHLIGHTS = [
  { icon: Zap, title: "Real-Time Scanning", text: "Every tool runs live analysis against your target, not cached or simulated data." },
  { icon: Lock, title: "Local-First Encryption", text: "AES-256 file encryption happens with your password — we never store your keys." },
  { icon: Radar, title: "Full Attack Surface View", text: "From open ports to missing headers, see every gap an attacker could exploit." },
  { icon: Fish, title: "AI-Style Risk Scoring", text: "Heuristic phishing detection scores URLs the way a trained analyst would." },
];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5, ease: "easeOut" } }),
};

export default function Landing() {
  return (
    <div className="overflow-hidden">
      {/* HERO */}
      <section className="relative pt-36 pb-24 sm:pt-44 sm:pb-32 px-5 sm:px-8">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-primary/15 rounded-full blur-3xl animate-pulse-slow" />
          <div className="absolute top-40 right-10 w-72 h-72 bg-accent/10 rounded-full blur-3xl animate-float" />
        </div>

        <div className="max-w-5xl mx-auto text-center">
          <motion.div initial="hidden" animate="show" variants={fadeUp} custom={0}
            className="inline-flex items-center gap-2 bg-primary/10 text-primary-dark dark:text-primary-light px-4 py-1.5 rounded-full text-sm font-medium mb-6"
          >
            <Sparkles className="w-4 h-4" /> AI-Assisted Threat Detection
          </motion.div>

          <motion.h1 initial="hidden" animate="show" variants={fadeUp} custom={1}
            className="font-heading font-extrabold text-4xl sm:text-6xl lg:text-7xl text-ink dark:text-cream leading-[1.08] tracking-tight"
          >
            See your attack surface <br className="hidden sm:block" />
            <span className="text-primary">before attackers do.</span>
          </motion.h1>

          <motion.p initial="hidden" animate="show" variants={fadeUp} custom={2}
            className="mt-6 text-lg text-ink/70 dark:text-cream/70 max-w-2xl mx-auto"
          >
            CyberShield AI bundles seven real security tools — password auditing, AES encryption,
            SSL checks, port scanning, vulnerability mapping, and AI phishing detection — into one clean dashboard.
          </motion.p>

          <motion.div initial="hidden" animate="show" variants={fadeUp} custom={3}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link to="/register" className="btn-primary text-base px-8 py-3.5 w-full sm:w-auto">
              Start Scanning Free <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/about" className="btn-secondary text-base px-8 py-3.5 w-full sm:w-auto">
              How It Works
            </Link>
          </motion.div>

          <motion.div initial="hidden" animate="show" variants={fadeUp} custom={4} className="mt-6 flex items-center justify-center gap-2 text-sm text-ink/50 dark:text-cream/50">
            <CheckCircle2 className="w-4 h-4 text-primary" /> No credit card required
            <span className="mx-1">·</span>
            <CheckCircle2 className="w-4 h-4 text-primary" /> Free forever tier
          </motion.div>
        </div>

        {/* Illustration: layered "radar" dashboard mock */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.7 }}
          className="max-w-5xl mx-auto mt-20 relative"
        >
          <div className="glass-card p-3 sm:p-5 relative overflow-hidden">
            <div className="rounded-xl bg-gradient-to-br from-ink to-ink-light p-6 sm:p-10 relative overflow-hidden min-h-[260px] sm:min-h-[340px]">
              <div className="absolute inset-0 opacity-20" style={{
                backgroundImage: "radial-gradient(circle, #73976A 1px, transparent 1px)",
                backgroundSize: "24px 24px",
              }} />
              <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-8 h-full">
                <div className="text-cream">
                  <p className="text-sm text-primary-light font-medium mb-2">Overall Security Score</p>
                  <p className="font-heading font-bold text-6xl sm:text-7xl">87<span className="text-2xl text-cream/50">/100</span></p>
                  <p className="text-sm text-cream/50 mt-2">Updated in real time as you scan</p>
                </div>
                <div className="relative w-40 h-40 sm:w-52 sm:h-52 shrink-0">
                  <div className="absolute inset-0 rounded-full border-8 border-white/10" />
                  <div className="absolute inset-0 rounded-full border-8 border-primary" style={{ clipPath: "polygon(50% 50%, 50% 0, 100% 0, 100% 100%, 0 100%, 0 0, 50% 0)" }} />
                  <ShieldCheck className="absolute inset-0 m-auto w-16 h-16 text-primary-light animate-pulse-slow" />
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* STATS */}
      <section className="py-16 border-y border-primary/10 bg-white/40 dark:bg-white/[0.02]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
          {STATS.map((s, i) => (
            <motion.div key={s.label} initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp} custom={i} className="text-center">
              <p className="font-heading font-bold text-3xl sm:text-4xl text-primary">{s.value}</p>
              <p className="text-sm text-ink/60 dark:text-cream/60 mt-1">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FEATURE HIGHLIGHTS */}
      <section className="py-24 px-5 sm:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <p className="section-label">Why CyberShield AI</p>
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-ink dark:text-cream mt-3">
              Enterprise-grade security checks, built for everyone
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {HIGHLIGHTS.map((h, i) => (
              <motion.div key={h.title} initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp} custom={i} className="glass-card p-6">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <h.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-heading font-semibold text-ink dark:text-cream mb-2">{h.title}</h3>
                <p className="text-sm text-ink/60 dark:text-cream/60 leading-relaxed">{h.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* TOOLS GRID */}
      <section className="py-24 px-5 sm:px-8 bg-white/40 dark:bg-white/[0.02]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <p className="section-label">The Toolkit</p>
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-ink dark:text-cream mt-3">
              Seven tools. One dashboard.
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {TOOLS.map((tool, i) => (
              <motion.div
                key={tool.key}
                initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp} custom={i}
                className="glass-card p-6 group cursor-default"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${tool.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <tool.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-heading font-semibold text-ink dark:text-cream mb-2">{tool.name}</h3>
                <p className="text-sm text-ink/60 dark:text-cream/60 leading-relaxed">{tool.description}</p>
              </motion.div>
            ))}
            <Link to="/register" className="glass-card p-6 flex flex-col items-center justify-center text-center bg-primary/5 hover:bg-primary/10 transition-colors">
              <ArrowRight className="w-8 h-8 text-primary mb-3" />
              <p className="font-heading font-semibold text-primary">Try all 7 tools free</p>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-5 sm:px-8">
        <motion.div
          initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}
          className="max-w-4xl mx-auto glass-card p-10 sm:p-16 text-center bg-gradient-to-br from-primary/10 via-transparent to-accent/5"
        >
          <ShieldCheck className="w-14 h-14 text-primary mx-auto mb-6" />
          <h2 className="font-heading font-bold text-3xl sm:text-4xl text-ink dark:text-cream">
            Ready to close your security gaps?
          </h2>
          <p className="text-ink/60 dark:text-cream/60 mt-4 max-w-lg mx-auto">
            Create a free account and run your first scan in under a minute — no installation required.
          </p>
          <Link to="/register" className="btn-primary text-base px-8 py-3.5 inline-flex mt-8">
            Get Started Free <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </section>
    </div>
  );
}
