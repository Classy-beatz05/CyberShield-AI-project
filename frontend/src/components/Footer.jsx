import React from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, Github, Twitter, Linkedin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-ink text-cream/80 pt-16 pb-8 mt-auto">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              <span className="font-heading font-bold text-lg text-cream">CyberShield AI</span>
            </div>
            <p className="text-sm text-cream/60 leading-relaxed">
              An intelligent, all-in-one cybersecurity toolkit for auditing, encrypting, and defending your digital surface.
            </p>
            <div className="flex gap-3 mt-5">
              {[Github, Twitter, Linkedin].map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 rounded-lg bg-white/10 hover:bg-primary flex items-center justify-center transition-colors">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-heading font-semibold text-cream mb-4">Security Tools</h4>
            <ul className="space-y-2 text-sm text-cream/60">
              <li><Link to="/register" className="hover:text-primary-light transition-colors">Password Checker</Link></li>
              <li><Link to="/register" className="hover:text-primary-light transition-colors">AES File Encryptor</Link></li>
              <li><Link to="/register" className="hover:text-primary-light transition-colors">Port Scanner</Link></li>
              <li><Link to="/register" className="hover:text-primary-light transition-colors">Vulnerability Scanner</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-semibold text-cream mb-4">Company</h4>
            <ul className="space-y-2 text-sm text-cream/60">
              <li><Link to="/about" className="hover:text-primary-light transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-primary-light transition-colors">Contact</Link></li>
              <li><Link to="/login" className="hover:text-primary-light transition-colors">Log In</Link></li>
              <li><Link to="/register" className="hover:text-primary-light transition-colors">Create Account</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-semibold text-cream mb-4">Stay Updated</h4>
            <p className="text-sm text-cream/60 mb-3">Get security tips and product news in your inbox.</p>
            <form onSubmit={(e) => e.preventDefault()} className="flex gap-2">
              <input type="email" placeholder="you@email.com" className="flex-1 min-w-0 bg-white/10 rounded-lg px-3 py-2 text-sm placeholder:text-cream/40 focus:outline-none focus:ring-2 focus:ring-primary" />
              <button className="bg-primary hover:bg-primary-dark px-4 py-2 rounded-lg text-sm font-semibold transition-colors">Join</button>
            </form>
          </div>
        </div>

        <div className="border-t border-white/10 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-cream/50">© {new Date().getFullYear()} CyberShield AI. All rights reserved.</p>
          <p className="text-xs text-cream/50">Built for defenders, not attackers.</p>
        </div>
      </div>
    </footer>
  );
}
