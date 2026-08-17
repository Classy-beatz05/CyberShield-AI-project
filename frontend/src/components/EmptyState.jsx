import React from "react";
import { Inbox } from "lucide-react";

export default function EmptyState({ icon: Icon = Inbox, title = "Nothing here yet", text = "", action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6">
      <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-5">
        <Icon className="w-8 h-8 text-primary" />
      </div>
      <h3 className="font-heading font-semibold text-lg text-ink dark:text-cream mb-1.5">{title}</h3>
      {text && <p className="text-sm text-ink/60 dark:text-cream/60 max-w-sm mb-5">{text}</p>}
      {action}
    </div>
  );
}
