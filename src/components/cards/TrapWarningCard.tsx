import React from "react";
import { AlertTriangle, CreditCard } from "lucide-react";

interface TrapWarningCardProps {
  note: string;
  zoneName: string;
  typicalCardFee?: number;
}

export function TrapWarningCard({ note, zoneName, typicalCardFee }: TrapWarningCardProps) {
  return (
    <div
      data-slot="trap-warning-card"
      className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="size-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs space-y-1">
          <p className="font-semibold text-amber-200 uppercase tracking-wide text-[11px]">
            Walk-In Trap Alert ({zoneName})
          </p>
          <p className="text-amber-100/85 leading-relaxed">{note}</p>
        </div>
      </div>

      {typeof typicalCardFee === "number" && (
        <div className="inline-flex items-center gap-1.5 self-start sm:self-center shrink-0 px-3 py-1.5 rounded-lg bg-well/80 border border-amber-500/30 text-[11px] font-mono text-amber-300">
          <CreditCard className="size-3.5 text-amber-400" />
          <span>Card: +{typicalCardFee}% • UPI: 0%</span>
        </div>
      )}
    </div>
  );
}
