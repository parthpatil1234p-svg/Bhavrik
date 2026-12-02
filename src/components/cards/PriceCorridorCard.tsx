"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, ChevronRight, AlertCircle, PackageCheck, TrendingDown } from "lucide-react";
import { formatINR } from "@/lib/utils";
import { ComputedPriceBand, StockStatus } from "@/types";
import { FreshnessBadge } from "./FreshnessBadge";

interface PriceCorridorCardProps {
  itemSlug: string;
  zoneSlug: string;
  name: string;
  brand: string;
  categoryName: string;
  typicalMsrp?: number;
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
  typicalMsrp,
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

  const savingsVsMsrp =
    isHealthy && typicalMsrp && typicalMsrp > corridor.medianPrice
      ? typicalMsrp - corridor.medianPrice
      : 0;

  const detailHref = `/item/${itemSlug}?zone=${encodeURIComponent(zoneSlug)}`;

  return (
    <article
      data-slot="price-corridor-card"
      className="rounded-2xl bg-surface/90 border border-hairline p-4 md:p-6 hover:border-slate-600/80 transition-colors shadow-card flex flex-col justify-between"
    >
      <div>
        {/* Category & Freshness Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-emerald-300 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/25">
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
        <div className="mb-4">
          <p className="text-xs text-muted font-medium mb-0.5">{brand}</p>
          <Link
            href={detailHref}
            className="text-base md:text-lg font-display font-bold leading-snug tracking-[-0.01em] text-foreground hover:text-bhav-emerald-light transition-colors line-clamp-2"
          >
            {name}
          </Link>
        </div>

        {/* Main Ground Truth Rate (भाव) */}
        {isHealthy ? (
          <div className="bg-well rounded-xl p-4 border border-hairline mb-4">
            <div className="flex items-baseline justify-between gap-2 mb-2">
              <div>
                <span className="text-[11px] text-muted uppercase tracking-wide block font-medium">
                  Asli Ground Rate (भाव)
                </span>
                <span className="text-2xl md:text-3xl font-mono font-extrabold text-foreground tracking-tight">
                  {formatINR(corridor.medianPrice)}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[11px] text-muted block">GST 18% Bill Total</span>
                <span className="text-sm font-mono font-bold text-bhav-emerald-light">
                  {formatINR(corridor.gstInvoicePrice)}
                </span>
              </div>
            </div>

            {/* Report Count, Stock Readiness & MSRP Savings */}
            <div className="flex flex-wrap items-center justify-between gap-2 mt-2 mb-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-lg border ${stockBadge.classes}`}
                >
                  <PackageCheck className="size-3.5" />
                  {stockBadge.text}
                </span>
                {savingsVsMsrp > 0 && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono font-medium px-2 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                    <TrendingDown className="size-3" />
                    -{formatINR(savingsVsMsrp)} vs MSRP
                  </span>
                )}
              </div>
              <span className="text-[11px] font-mono text-muted">
                {corridor.activeReportCount}{" "}
                {corridor.activeReportCount === 1 ? "report" : "reports"} • {corridor.confidenceGrade} conf.
              </span>
            </div>

            {/* Visual Price Corridor Bar */}
            <div>
              <div className="flex items-center justify-between text-[11px] font-mono text-muted mb-1.5">
                <span>Lowest: {formatINR(corridor.minVerifiedPrice)}</span>
                <span>Ceiling: {formatINR(corridor.maxVerifiedPrice)}</span>
              </div>
              <div className="relative h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="absolute inset-y-0 left-0 bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-500 rounded-full opacity-85"
                  style={{ width: "100%" }}
                />
                <div
                  className="absolute top-0 bottom-0 w-1.5 bg-white shadow-sm rounded-full transition-all"
                  style={{ left: `${medianPercent}%` }}
                />
              </div>
            </div>

            {/* Cash vs GST Disclaimer */}
            <div className="mt-3 pt-2.5 border-t border-hairline flex items-center justify-between text-xs">
              <span className="text-muted">Pre-Tax Cash Est:</span>
              <span className="font-mono text-amber-300 font-semibold">
                {formatINR(corridor.cashExpectedPrice)} (verbal quote)
              </span>
            </div>
          </div>
        ) : (
          <div className="bg-well/60 rounded-xl p-4 text-center border border-dashed border-hairline mb-4">
            <AlertCircle className="size-6 text-muted mx-auto mb-1.5" />
            <p className="text-xs text-slate-300 font-medium">No verified quotes in this hub yet.</p>
            <p className="text-[11px] text-muted mt-0.5">
              {typicalMsrp ? `Reference MSRP: ${formatINR(typicalMsrp)} — ` : ""}
              Tap + Report to add today&apos;s shop price.
            </p>
          </div>
        )}
      </div>

      {/* Action Footer (consistent 44px height & rounded-lg radius) */}
      <div className="flex items-center gap-2 pt-1">
        <button
          type="button"
          onClick={() => onOpenShield(itemSlug)}
          className="flex-1 min-h-[44px] py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700/80 text-bhav-emerald-light text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors border border-hairline cursor-pointer"
        >
          <ShieldCheck className="size-4 text-bhav-emerald-light" />
          <span>Counter Shield</span>
        </button>

        <button
          type="button"
          onClick={() => onReportPrice(itemSlug)}
          className="min-h-[44px] py-2 px-3.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 text-xs font-semibold border border-emerald-500/30 transition-colors cursor-pointer"
        >
          + Report
        </button>

        <Link
          href={detailHref}
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg bg-slate-800 hover:bg-slate-700 text-muted hover:text-white transition-colors border border-hairline"
          aria-label={`View shop quotes for ${name}`}
        >
          <ChevronRight className="size-4" />
        </Link>
      </div>
    </article>
  );
}
