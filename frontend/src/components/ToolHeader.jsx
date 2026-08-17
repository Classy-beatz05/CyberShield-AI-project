import React from "react";
import { motion } from "framer-motion";

export default function ToolHeader({ icon: Icon, title, description }) {
  return (
    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="flex items-start gap-4 mb-8">
      <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center shrink-0 shadow-md">
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div>
        <h1 className="font-heading font-bold text-2xl sm:text-3xl text-ink dark:text-cream">{title}</h1>
        <p className="text-sm text-ink/60 dark:text-cream/60 mt-1">{description}</p>
      </div>
    </motion.div>
  );
}
