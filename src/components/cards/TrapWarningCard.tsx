import React from "react";
import { AlertTriangle } from "lucide-react";

interface TrapWarningCardProps {
  note: string;
  zoneName: string;
}

export function TrapWarningCard({ note, zoneName }: TrapWarningCardProps) {
  return (
    <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 flex items-start gap-3">
      <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
      <div className="text-xs space-y-0.5">
        <p className="font-semibold text-amber-200 uppercase tracking-wider text-[11px]">
          Walk-In Trap Alert ({zoneName})
        </p>
        <p className="text-amber-300/90 leading-relaxed">{note}</p>
      </div>
    </div>
  );
}
