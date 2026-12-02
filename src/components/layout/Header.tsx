"use client";

import React from "react";
import { ChevronDown, MapPin, Zap } from "lucide-react";
import { MarketZone } from "@/types";

interface HeaderProps {
  zones: MarketZone[];
  selectedZone: MarketZone;
  onSelectZone: (zone: MarketZone) => void;
  onOpenReport: () => void;
}

export function Header({ zones, selectedZone, onSelectZone, onOpenReport }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 w-full border-b border-slate-800/80 bg-[#090d16]/90 backdrop-blur-md">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
        {/* Brand Logo & Tagline */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center shadow-lg shadow-emerald-900/30 border border-emerald-400/30">
            <span className="font-display font-black text-white text-lg tracking-tight">भाव</span>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-display font-bold text-lg text-white tracking-tight">Bhavrik</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-medium">
                LIVE
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">Asli Walk-In Ground Rate & Stock Signal</p>
          </div>
        </div>

        {/* Market Zone Dropdown Picker */}
        <div className="flex items-center gap-2 min-w-0">
          <div className="relative flex items-center min-w-0">
            <MapPin className="w-4 h-4 text-emerald-400 absolute left-3 pointer-events-none shrink-0" />
            <select
              aria-label="Select Market Zone"
              value={selectedZone.slug}
              onChange={(e) => {
                const found = zones.find((z) => z.slug === e.target.value);
                if (found) onSelectZone(found);
              }}
              className="min-h-[44px] max-w-[185px] sm:max-w-none pl-9 pr-8 py-2 text-xs md:text-sm font-medium bg-slate-900/90 text-slate-200 border border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50 appearance-none [-webkit-appearance:none] cursor-pointer hover:border-slate-600 transition-colors truncate"
            >
              {zones.map((zone) => (
                <option key={zone.slug} value={zone.slug} className="bg-slate-900 text-slate-100">
                  {zone.name} ({zone.city})
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-2.5" />
          </div>

          {/* Quick Field Report CTA button */}
          <button
            onClick={onOpenReport}
            className="hidden sm:inline-flex min-h-[44px] items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-950/40 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer shrink-0"
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            <span>Drop Bhav</span>
          </button>
        </div>
      </div>
    </header>
  );
}
