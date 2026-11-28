"use client";

import React from "react";
import { Zap, Shield, Search, Home } from "lucide-react";

interface MobileNavProps {
  onOpenReport: () => void;
  onScrollToSearch: () => void;
}

export function MobileNav({ onOpenReport, onScrollToSearch }: MobileNavProps) {
  return (
    <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#090d16]/95 backdrop-blur-xl border-t border-slate-800/90 px-4 py-2 pb-5">
      <div className="flex items-center justify-around max-w-md mx-auto">
        {/* Home */}
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="flex flex-col items-center gap-1 text-slate-400 hover:text-emerald-400 transition-colors p-2"
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] font-medium">Bhavrik</span>
        </button>

        {/* Center Primary Action: 10-Second Field Report */}
        <button
          onClick={onOpenReport}
          className="relative -top-4 flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-tr from-emerald-600 to-emerald-400 text-white shadow-xl shadow-emerald-500/30 border-2 border-[#090d16] active:scale-95 transition-transform"
          aria-label="Submit Price Report"
        >
          <Zap className="w-7 h-7 fill-white" />
        </button>

        {/* Search */}
        <button
          onClick={onScrollToSearch}
          className="flex flex-col items-center gap-1 text-slate-400 hover:text-emerald-400 transition-colors p-2"
        >
          <Search className="w-5 h-5" />
          <span className="text-[10px] font-medium">Search</span>
        </button>
      </div>
    </nav>
  );
}
