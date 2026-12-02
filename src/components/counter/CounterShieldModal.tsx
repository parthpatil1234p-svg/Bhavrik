"use client";

import React, { useEffect, useState } from "react";
import { ShieldCheck, X, CheckCircle2 } from "lucide-react";
import { CounterChecklistItem } from "@/types";

interface CounterShieldModalProps {
  isOpen: boolean;
  onClose: () => void;
  itemName: string;
  zoneName: string;
  checklist: CounterChecklistItem[];
  medianPrice: number;
  cashEstimate: number;
}

export function CounterShieldModal({
  isOpen,
  onClose,
  itemName,
  zoneName,
  checklist,
  medianPrice,
  cashEstimate,
}: CounterShieldModalProps) {
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setCheckedIds({});
  }, [itemName, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const allChecked = checklist.length > 0 && checklist.every((c) => checkedIds[c.id]);

  return (
    <div
      data-slot="counter-shield-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="counter-shield-title"
    >
      <div className="relative w-full max-w-lg rounded-2xl bg-surface border border-hairline shadow-card p-6 overflow-hidden max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 min-w-[44px] min-h-[44px] flex items-center justify-center text-muted hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          aria-label="Close Modal"
        >
          <X className="size-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-4 pr-10">
          <div className="size-12 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-bhav-emerald-light shrink-0">
            <ShieldCheck className="size-6" />
          </div>
          <div>
            <h3 id="counter-shield-title" className="font-display font-bold text-lg text-foreground leading-snug">
              At-Counter Defense Shield
            </h3>
            <p className="text-xs text-emerald-300 font-medium line-clamp-1">{itemName}</p>
            <p className="text-[11px] text-muted">
              At shop in <span className="text-foreground font-semibold">{zoneName}</span>? Verify these 3 points before paying.
            </p>
          </div>
        </div>

        {/* Price Verification Reality Box */}
        <div className="p-3.5 rounded-xl bg-well border border-hairline mb-5 text-xs flex items-center justify-between gap-3">
          <div>
            <span className="text-muted block text-[11px]">Verbal Pre-Tax Quote</span>
            <span className="font-mono text-amber-400 font-bold text-base">
              {cashEstimate > 0 ? `₹${cashEstimate.toLocaleString("en-IN")}` : "N/A"}
            </span>
          </div>
          <div className="text-center font-bold text-slate-600">→</div>
          <div className="text-right">
            <span className="text-muted block text-[11px]">Final 18% GST Bill Target</span>
            <span className="font-mono text-bhav-emerald-light font-bold text-base">
              {medianPrice > 0 ? `₹${medianPrice.toLocaleString("en-IN")}` : "Unverified"}
            </span>
          </div>
        </div>

        {/* 3-Point Checklist */}
        <div className="space-y-3 mb-6">
          {checklist.map((item) => {
            const isChecked = Boolean(checkedIds[item.id]);

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleCheck(item.id)}
                className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer flex items-start gap-3 select-none ${
                  isChecked
                    ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-200"
                    : "bg-slate-800/40 border-hairline text-slate-300 hover:border-slate-600"
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  <CheckCircle2
                    className={`size-5 transition-transform ${
                      isChecked ? "text-bhav-emerald-light scale-110" : "text-slate-600"
                    }`}
                  />
                </div>
                <div>
                  <h4 className="font-semibold text-xs md:text-sm text-foreground mb-0.5">{item.title}</h4>
                  <p className="text-[11px] leading-relaxed opacity-85">{item.description}</p>
                </div>
              </button>
            );
          })}
        </div>

        {allChecked ? (
          <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-center mb-4 text-emerald-300 text-xs font-bold flex items-center justify-center gap-2 animate-in zoom-in-95">
            <ShieldCheck className="size-4 text-bhav-emerald-light shrink-0" />
            <span>Counter-Protected. Verified and safe to pay.</span>
          </div>
        ) : (
          <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-center mb-4 text-amber-300 text-[11px]">
            Tap all 3 items once verified with the salesperson.
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[44px] py-3 rounded-lg bg-bhav-emerald hover:bg-emerald-500 text-white font-semibold text-xs tracking-wide transition-transform active:scale-[0.99] cursor-pointer"
        >
          {allChecked ? "Done & Ready to Buy" : "Close Shield"}
        </button>
      </div>
    </div>
  );
}
