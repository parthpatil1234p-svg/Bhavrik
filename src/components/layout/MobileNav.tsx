"use client";

import React from "react";
import { Zap, Search, Home } from "lucide-react";

interface MobileNavProps {
  onOpenReport: () => void;
  onScrollToSearch: () => void;
}

export function MobileNav({ onOpenReport, onScrollToSearch }: MobileNavProps) {
  return (
    <nav
      data-slot="mobile-nav"
      aria-label="Mobile quick actions"
      className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-canvas/95 backdrop-blur-xl border-t border-hairline px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))]"
    >
      <div className="flex items-center justify-around max-w-md mx-auto">
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="min-w-[56px] min-h-[44px] flex flex-col items-center justify-center gap-1 text-muted hover:text-bhav-emerald-light transition-colors rounded-lg cursor-pointer"
        >
          <Home className="size-5" />
          <span className="text-[11px] font-medium leading-none">Bhavrik</span>
        </button>

        <button
          type="button"
          onClick={onOpenReport}
          className="relative -top-4 flex items-center justify-center size-14 rounded-full bg-gradient-to-tr from-emerald-600 to-emerald-400 text-white shadow-xl shadow-emerald-950/60 border-2 border-canvas active:scale-95 transition-transform cursor-pointer"
          aria-label="Submit Price Report"
        >
          <Zap className="size-6 fill-white" />
        </button>

        <button
          type="button"
          onClick={onScrollToSearch}
          className="min-w-[56px] min-h-[44px] flex flex-col items-center justify-center gap-1 text-muted hover:text-bhav-emerald-light transition-colors rounded-lg cursor-pointer"
        >
          <Search className="size-5" />
          <span className="text-[11px] font-medium leading-none">Search</span>
        </button>
      </div>
    </nav>
  );
}
