import React from "react";

export default function ScoreRing({ score = 0, size = 140, strokeWidth = 12, label, sublabel }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const color = score >= 80 ? "#73976A" : score >= 50 ? "#BD8B44" : "#BD4444";

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="currentColor" className="text-primary/10" strokeWidth={strokeWidth} />
        <circle
          cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={color} strokeWidth={strokeWidth}
          strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 1s ease-out" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="font-heading font-bold text-3xl text-ink dark:text-cream">{label ?? score}</span>
        {sublabel && <span className="text-xs text-ink/50 dark:text-cream/50 mt-0.5">{sublabel}</span>}
      </div>
    </div>
  );
}
