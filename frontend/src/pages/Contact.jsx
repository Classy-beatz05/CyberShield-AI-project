import React, { useState } from "react";
import { motion } from "framer-motion";
import { Mail, MessageSquare, Send, MapPin, Phone } from "lucide-react";
import toast from "react-hot-toast";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error("Please fill in every field.");
      return;
    }
    setSending(true);
    setTimeout(() => {
      setSending(false);
      setSent(true);
      toast.success("Message sent! We'll get back to you soon.");
      setForm({ name: "", email: "", message: "" });
    }, 900);
  };

  return (
    <div className="pt-32 pb-24 px-5 sm:px-8">
      <div className="max-w-6xl mx-auto grid lg:grid-cols-5 gap-12">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }} className="lg:col-span-2">
          <p className="section-label">Get in Touch</p>
          <h1 className="font-heading font-bold text-3xl sm:text-4xl text-ink dark:text-cream mt-3 mb-6">
            Questions about a scan result? We're listening.
          </h1>
          <p className="text-ink/60 dark:text-cream/60 mb-8">
            Whether it's a bug report, a feature request, or a question about interpreting your findings,
            our team typically responds within one business day.
          </p>

          <div className="space-y-5">
            {[
              { icon: Mail, label: "Email", value: "aryanzambare@orchidengg.ac.in" },
              { icon: Phone, label: "Phone", value: "+91 8975079094" },
              { icon: MapPin, label: "Website", value: "aryan-z-portfolio.netlify.app" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <item.icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-ink/50 dark:text-cream/50">{item.label}</p>
                  <p className="text-sm font-medium text-ink dark:text-cream">{item.value}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }} className="lg:col-span-3">
          <div className="glass-card p-8 sm:p-10">
            {sent ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-5">
                  <Send className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-heading font-semibold text-xl text-ink dark:text-cream mb-2">Message received</h3>
                <p className="text-ink/60 dark:text-cream/60 mb-6">Thanks for reaching out — we'll be in touch soon.</p>
                <button onClick={() => setSent(false)} className="btn-secondary">Send another message</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className="text-sm font-medium text-ink/80 dark:text-cream/80 mb-1.5 block">Your name</label>
                    <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Jane Doe" className="input-field" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-ink/80 dark:text-cream/80 mb-1.5 block">Email address</label>
                    <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@company.com" className="input-field" />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-ink/80 dark:text-cream/80 mb-1.5 block">Message</label>
                  <div className="relative">
                    <MessageSquare className="absolute left-3.5 top-4 w-4 h-4 text-ink/40 dark:text-cream/40" />
                    <textarea
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Tell us what's on your mind..."
                      rows={6}
                      className="input-field pl-10 resize-none"
                    />
                  </div>
                </div>
                <button type="submit" disabled={sending} className="btn-primary w-full sm:w-auto">
                  {sending ? "Sending..." : "Send Message"}
                  {!sending && <Send className="w-4 h-4" />}
                </button>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
