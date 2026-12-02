"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, ChevronRight, AlertCircle, PackageCheck } from "lucide-react";
import { formatINR } from "@/lib/utils";
import { ComputedPriceBand, StockStatus } from "@/types";
import { FreshnessBadge } from "./FreshnessBadge";

interface PriceCorridorCardProps {
  itemSlug: string;
  zoneSlug: string;
  name: string;
  brand: string;
  categoryName: string;
  corridor: ComputedPriceBand;
  onOpenShield: (itemSlug: string) => void;
  onReportPrice: (itemSlug: string) => void;
}

function getStockLabel(status?: StockStatus): { text: string; classes: string } {
  if (status === "LOW_STOCK") {
    return {
      text: "Low Stock (1-2 Left)",
      classes: "bg-amber-500/10 text-amber-300 border-amber-500/30",
    };
  }
  if (status === "CHECK_FIRST") {
    return {
      text: "Check Stock First",
      classes: "bg-slate-700/40 text-slate-300 border-slate-600/50",
    };
  }
  return {
    text: "In Stock",
    classes: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30",
  };
}

export function PriceCorridorCard({
  itemSlug,
  zoneSlug,
  name,
  brand,
  categoryName,
  corridor,
  onOpenShield,
  onReportPrice,
}: PriceCorridorCardProps) {
  const isHealthy = corridor.medianPrice > 0;
  const stockBadge = getStockLabel(corridor.latestStockStatus);

  const min = corridor.minVerifiedPrice || corridor.medianPrice * 0.95;
  const max = corridor.maxVerifiedPrice || corridor.medianPrice * 1.05;
  const range = max - min || 1;
  const medianPercent = Math.min(96, Math.max(4, ((corridor.medianPrice - min) / range) * 100));

  const detailHref = `/item/${itemSlug}?zone=${encodeURIComponent(zoneSlug)}`;

  return (
    <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 md:p-5 hover:border-slate-700 transition-all shadow-lg hover:shadow-emerald-950/20 group flex flex-col justify-between">
      <div>
        {/* Category & Freshness Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-md border border-emerald-500/20">
            {categoryName}
          </span>
          {isHealthy && (
            <FreshnessBadge
              score={corridor.freshnessPercentage / 100}
              minutesAgo={corridor.lastVerifiedMinutesAgo}
            />
          )}
        </div>

        {/* Item Title & Brand */}
        <div className="mb-3">
          <p className="text-xs text-slate-400 font-medium">{brand}</p>
          <Link
            href={detailHref}
            className="text-base md:text-lg font-bold text-slate-100 hover:text-emerald-400 transition-colors line-clamp-2"
          >
            {name}
          </Link>
        </div>

        {/* Main Ground Truth Rate (भाव) */}
        {isHealthy ? (
          <div className="bg-[#0b0f19] rounded-xl p-3.5 border border-slate-800/90 mb-4">
            <div className="flex items-baseline justify-between gap-2 mb-1.5">
              <div>
                <span className="text-[11px] text-slate-400 uppercase tracking-wider block font-medium">
                  Asli Ground Rate (भाव)
                </span>
                <span className="text-2xl md:text-3xl font-mono font-extrabold text-white tracking-tight">
                  {formatINR(corridor.medianPrice)}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 block">GST 18% Bill Total</span>
                <span className="text-xs font-mono font-bold text-emerald-400">
                  {formatINR(corridor.gstInvoicePrice)}
                </span>
              </div>
            </div>

            {/* Report Count & Stock Readiness Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 mt-2 mb-2.5">
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md border ${stockBadge.classes}`}
              >
                <PackageCheck className="w-3 h-3" />
                {stockBadge.text}
              </span>
              <span className="text-[11px] font-mono text-slate-400">
                {corridor.activeReportCount}{" "}
                {corridor.activeReportCount === 1 ? "report" : "reports"} • {corridor.confidenceGrade} conf.
              </span>
            </div>

            {/* Visual Price Corridor Bar */}
            <div className="mt-2">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-1">
                <span>Lowest: {formatINR(corridor.minVerifiedPrice)}</span>
                <span>Ceiling: {formatINR(corridor.maxVerifiedPrice)}</span>
              </div>
              <div className="relative h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="absolute inset-y-0 left-0 bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-500 rounded-full opacity-80"
                  style={{ width: "100%" }}
                />
                <div
                  className="absolute top-0 bottom-0 w-1.5 bg-white shadow-md shadow-white rounded-full transition-all"
                  style={{ left: `${medianPercent}%` }}
                />
              </div>
            </div>

            {/* Cash vs GST Disclaimer */}
            <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Pre-Tax Cash Est:</span>
              <span className="font-mono text-amber-300 font-semibold">
                {formatINR(corridor.cashExpectedPrice)} (verbal quote)
              </span>
            </div>
          </div>
        ) : (
          <div className="bg-slate-800/30 rounded-xl p-4 text-center border border-dashed border-slate-700/60 mb-4">
            <AlertCircle className="w-6 h-6 text-slate-400 mx-auto mb-1.5" />
            <p className="text-xs text-slate-300 font-medium">No verified quotes in this hub yet.</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Be the first walk-in buyer to report a price!</p>
          </div>
        )}
      </div>

      {/* Action Footer (44px+ touch targets) */}
      <div className="flex items-center gap-2 pt-1">
        <button
          onClick={() => onOpenShield(itemSlug)}
          className="flex-1 min-h-[44px] py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700/80 text-emerald-400 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors border border-slate-700/60 cursor-pointer"
        >
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Counter Shield</span>
        </button>

        <button
          onClick={() => onReportPrice(itemSlug)}
          className="min-h-[44px] py-2 px-3.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 text-xs font-semibold border border-emerald-500/30 transition-colors cursor-pointer"
        >
          + Report
        </button>

        <Link
          href={detailHref}
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          aria-label={`View shop quotes for ${name}`}
        >
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
