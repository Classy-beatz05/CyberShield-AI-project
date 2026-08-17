import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ShieldAlert, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-5 text-center bg-cream dark:bg-ink relative overflow-hidden">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-pulse-slow" />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="relative z-10">
        <ShieldAlert className="w-20 h-20 text-accent mx-auto mb-6" />
        <h1 className="font-heading font-extrabold text-7xl sm:text-8xl text-ink dark:text-cream">404</h1>
        <p className="font-heading font-semibold text-xl text-ink dark:text-cream mt-4">This route couldn't be verified.</p>
        <p className="text-ink/60 dark:text-cream/60 mt-2 max-w-md mx-auto">
          The page you're looking for doesn't exist or may have been moved. Let's get you back to safety.
        </p>
        <Link to="/" className="btn-primary inline-flex mt-8">
          <Home className="w-4 h-4" /> Back to Home
        </Link>
      </motion.div>
    </div>
  );
}
