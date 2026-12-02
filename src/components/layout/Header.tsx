"use client";

import React from "react";
import { MapPin, Zap } from "lucide-react";
import { MarketZone } from "@/types";

interface HeaderProps {
  zones: MarketZone[];
  selectedZone: MarketZone;
  onSelectZone: (zone: MarketZone) => void;
  onOpenReport: () => void;
}

export function Header({ zones, selectedZone, onSelectZone, onOpenReport }: HeaderProps) {
  return (
    <header
      data-slot="app-header"
      className="sticky top-0 z-30 w-full border-b border-hairline bg-canvas/90 backdrop-blur-md"
    >
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
        {/* Brand Logo & Tagline */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <div className="size-9 sm:size-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center shadow-md border border-emerald-400/30">
            <span className="font-display font-black text-white text-base sm:text-lg tracking-tight">भाव</span>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-display font-bold text-base sm:text-lg text-foreground tracking-tight">Bhavrik</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-medium">
                LIVE
              </span>
            </div>
            <p className="text-[11px] text-muted hidden sm:block">Asli Walk-In Ground Rate & Stock Signal</p>
          </div>
        </div>

        {/* Market Zone Dropdown Picker */}
        <div className="flex items-center gap-2 min-w-0">
          <div className="relative flex items-center min-w-0">
            <MapPin className="size-4 text-bhav-emerald-light absolute left-2.5 sm:left-3 pointer-events-none shrink-0" />
            <select
              aria-label="Select Market Zone"
              value={selectedZone.slug}
              onChange={(e) => {
                const found = zones.find((z) => z.slug === e.target.value);
                if (found) onSelectZone(found);
              }}
              className="min-h-[44px] w-full max-w-[196px] sm:max-w-none pl-8 sm:pl-9 pr-2 sm:pr-3 py-2 text-xs md:text-sm font-medium bg-surface text-foreground border border-hairline rounded-lg cursor-pointer hover:border-slate-600 transition-colors"
            >
              {zones.map((zone) => (
                <option key={zone.slug} value={zone.slug} className="bg-surface text-foreground">
                  {zone.name} ({zone.city})
                </option>
              ))}
            </select>
          </div>

          {/* Quick Field Report CTA button */}
          <button
            type="button"
            onClick={onOpenReport}
            className="hidden sm:inline-flex min-h-[44px] items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-bhav-emerald hover:bg-emerald-500 text-white shadow-sm transition-transform active:scale-[0.98] cursor-pointer shrink-0"
          >
            <Zap className="size-3.5 fill-current" />
            <span>Drop Bhav</span>
          </button>
        </div>
      </div>
    </header>
  );
}
