import React from "react";
import { motion } from "framer-motion";
import { ShieldCheck, Target, Users, Rocket } from "lucide-react";

const VALUES = [
  { icon: Target, title: "Precision First", text: "Every scan is built on real protocols — TLS handshakes, TCP connects, HTTP headers — not guesswork." },
  { icon: Users, title: "Built for Everyone", text: "From students learning security to teams auditing production infrastructure, the toolkit scales with you." },
  { icon: Rocket, title: "Always Improving", text: "New detection heuristics and CVE mappings ship continuously as the threat landscape evolves." },
];

export default function About() {
  return (
    <div className="pt-32 pb-24 px-5 sm:px-8">
      <div className="max-w-4xl mx-auto text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <ShieldCheck className="w-14 h-14 text-primary mx-auto mb-6" />
          <p className="section-label">Our Mission</p>
          <h1 className="font-heading font-bold text-4xl sm:text-5xl text-ink dark:text-cream mt-3">
            Security tooling that doesn't require a security team.
          </h1>
          <p className="text-lg text-ink/70 dark:text-cream/70 mt-6 leading-relaxed">
            CyberShield AI was built on a simple belief: everyone deploying software on the internet deserves
            access to the same class of security checks that enterprise teams use — without the enterprise price tag
            or the steep learning curve.
          </p>
        </motion.div>
      </div>

      <div className="max-w-5xl mx-auto mt-20 grid sm:grid-cols-3 gap-6">
        {VALUES.map((v, i) => (
          <motion.div
            key={v.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1, duration: 0.5 }}
            className="glass-card p-8 text-center"
          >
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-5">
              <v.icon className="w-7 h-7 text-primary" />
            </div>
            <h3 className="font-heading font-semibold text-lg text-ink dark:text-cream mb-2">{v.title}</h3>
            <p className="text-sm text-ink/60 dark:text-cream/60 leading-relaxed">{v.text}</p>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="max-w-4xl mx-auto mt-20 glass-card p-10 sm:p-12"
      >
        <h2 className="font-heading font-bold text-2xl text-ink dark:text-cream mb-4">How the toolkit works</h2>
        <p className="text-ink/70 dark:text-cream/70 leading-relaxed mb-4">
          Each tool in the dashboard performs live analysis: the password checker computes real Shannon entropy,
          the SSL checker opens an actual TLS handshake with the target host, the port scanner performs real TCP
          connect probes, and the vulnerability scanner cross-references discovered services against a curated
          CVE reference set. Every scan you run is saved to your private report history, so you can track how
          your security posture changes over time.
        </p>
        <p className="text-ink/70 dark:text-cream/70 leading-relaxed">
          We built this for developers, students, freelancers, and small teams who need trustworthy answers fast —
          without spinning up a full security operations pipeline.
        </p>
      </motion.div>
    </div>
  );
}
