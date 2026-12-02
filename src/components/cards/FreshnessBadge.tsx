import React from "react";
import { getFreshnessBadge } from "@/lib/scoring/decay";
import { cn } from "@/lib/utils";

interface FreshnessBadgeProps {
  score: number;
  minutesAgo: number;
  className?: string;
}

export function FreshnessBadge({ score, minutesAgo, className }: FreshnessBadgeProps) {
  const badge = getFreshnessBadge(score);

  const formattedTime =
    minutesAgo < 60
      ? `${minutesAgo}m ago`
      : minutesAgo < 1440
      ? `${Math.floor(minutesAgo / 60)}h ago`
      : `${Math.floor(minutesAgo / 1440)}d ago`;

  return (
    <div
      data-slot="freshness-badge"
      className={cn(
        "inline-flex items-center gap-2 px-2.5 py-1 rounded-lg text-xs font-mono border backdrop-blur-sm whitespace-nowrap",
        badge.colorClass,
        className
      )}
    >
      <span className="relative flex size-2">
        {score >= 0.8 && (
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
        )}
        <span
          className={cn(
            "relative inline-flex rounded-full size-2",
            score >= 0.8 ? "bg-emerald-400" : score >= 0.5 ? "bg-amber-400" : "bg-slate-400"
          )}
        />
      </span>
      <span>
        {badge.percentage}% Fresh • {formattedTime}
      </span>
    </div>
  );
}
