import React from "react";

export default function GlassCard({ children, className = "", hover = true, ...props }) {
  return (
    <div className={`glass-card p-6 ${hover ? "" : "hover:shadow-glass"} ${className}`} {...props}>
      {children}
    </div>
  );
}
