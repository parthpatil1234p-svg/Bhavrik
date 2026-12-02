"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { MotionConfig } from "framer-motion";
import { ArrowLeft, ShieldCheck, Zap, Store, Clock, AlertCircle } from "lucide-react";
import { formatINR, formatTimeAgo } from "@/lib/utils";
import { Item, MarketZone, Category, ComputedPriceBand, CounterChecklistItem } from "@/types";
import { FreshnessBadge } from "@/components/cards/FreshnessBadge";
import { TrapWarningCard } from "@/components/cards/TrapWarningCard";
import { CounterShieldModal } from "@/components/counter/CounterShieldModal";
import { QuickCaptureModal } from "@/components/capture/QuickCaptureModal";

interface ShopQuote {
  id: string;
  shopName: string;
  building: string;
  price: number;
  basePrice: number;
  includesGst: boolean;
  stockStatus: string;
  reportedAt: string;
  freshnessScore: number;
}

interface ItemDetailData {
  item: Item;
  category: Category;
  marketZone: MarketZone;
  corridor: ComputedPriceBand;
  counterDefenseChecklist: CounterChecklistItem[];
  recentQuotes: ShopQuote[];
}

export function ItemDetailClient() {
  const params = useParams();
  const searchParams = useSearchParams();
  const slug = params?.slug as string;
  const zoneSlug = searchParams.get("zone") || "nehru-place";

  const [data, setData] = useState<ItemDetailData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [isShieldOpen, setIsShieldOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);

  const fetchDetail = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch(`/api/items/${slug}?zone=${encodeURIComponent(zoneSlug)}`);
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || "Product not found in Bhavrik catalog.");
      }
      setData(json.data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load item details.");
      setData(null);
    } finally {
      setIsLoading(false);
    }
  }, [slug, zoneSlug]);

  useEffect(() => {
    if (slug) {
      fetchDetail();
    }
  }, [slug, fetchDetail]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center text-slate-300">
        <div className="flex items-center gap-2 font-mono text-sm">
          <span className="size-2.5 rounded-full bg-emerald-400 animate-ping" />
          <span>Verifying Local Market Quotes...</span>
        </div>
      </div>
    );
  }

  if (errorMsg || !data) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center p-4 text-foreground">
        <div className="max-w-md w-full rounded-2xl bg-surface border border-hairline p-6 text-center space-y-4 shadow-card">
          <AlertCircle className="size-10 text-amber-400 mx-auto" />
          <h1 className="text-lg font-display font-bold text-foreground">Quote Feed Unavailable</h1>
          <p className="text-xs text-muted">{errorMsg || "This item could not be found."}</p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-lg bg-bhav-emerald hover:bg-emerald-500 text-white text-xs font-semibold"
          >
            <ArrowLeft className="size-4" />
            <span>Back to Market Feed</span>
          </Link>
        </div>
      </div>
    );
  }

  const { item, marketZone, corridor, counterDefenseChecklist, recentQuotes } = data;
  const hasQuotes = corridor.medianPrice > 0;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-canvas text-foreground flex flex-col pb-20">
        <header className="sticky top-0 z-30 w-full border-b border-hairline bg-canvas/90 backdrop-blur-md">
          <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
            <Link
              href="/"
              className="min-h-[44px] flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-foreground transition-colors"
            >
              <ArrowLeft className="size-4" />
              <span>Back to Market</span>
            </Link>

            <div className="flex items-center gap-1.5 text-xs text-slate-300 font-medium">
              <Store className="size-3.5 text-bhav-emerald-light" />
              <span>
                {marketZone.name} ({marketZone.city})
              </span>
            </div>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-4 w-full flex-1 pt-6 space-y-6">
          <section className="rounded-2xl bg-surface border border-hairline p-6 shadow-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-emerald-300 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/25">
                {item.brand} • {data.category?.name || "Hardware"}
              </span>
              {hasQuotes && (
                <FreshnessBadge
                  score={corridor.freshnessPercentage / 100}
                  minutesAgo={corridor.lastVerifiedMinutesAgo}
                />
              )}
            </div>

            <h1 className="text-xl md:text-2xl font-display font-extrabold text-foreground leading-snug tracking-[-0.01em]">
              {item.name}
            </h1>

            {hasQuotes ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                <div className="p-4 rounded-xl bg-well border border-hairline space-y-1">
                  <span className="text-xs text-muted block font-medium">
                    Asli Ground Rate (भाव with 18% GST)
                  </span>
                  <span className="text-3xl font-mono font-black text-bhav-emerald-light">
                    {formatINR(corridor.medianPrice)}
                  </span>
                  <p className="text-[11px] text-muted">
                    {corridor.activeReportCount}{" "}
                    {corridor.activeReportCount === 1 ? "verified report" : "verified reports"} •{" "}
                    {corridor.confidenceGrade} confidence
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-well border border-hairline space-y-1">
                  <span className="text-xs text-muted block font-medium">
                    Verbal Pre-Tax Quote (Cash Estimate)
                  </span>
                  <span className="text-3xl font-mono font-black text-amber-300">
                    {formatINR(corridor.cashExpectedPrice)}
                  </span>
                  <p className="text-[11px] text-amber-400/80">Often quoted verbally before billing</p>
                </div>
              </div>
            ) : (
              <div className="p-5 rounded-xl bg-well border border-dashed border-hairline text-center space-y-1.5">
                <p className="text-sm text-foreground font-medium">
                  No verified walk-in quotes in {marketZone.name} yet.
                </p>
                <p className="text-xs text-muted">
                  Typical reference MSRP: {formatINR(item.typicalMsrp)}. Tap &quot;Report Bhav&quot; to log the first shop quote.
                </p>
              </div>
            )}

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsShieldOpen(true)}
                className="flex-1 min-h-[44px] py-3 px-4 rounded-lg bg-bhav-emerald hover:bg-emerald-500 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-transform active:scale-[0.99] cursor-pointer"
              >
                <ShieldCheck className="size-4" />
                <span>Open At-Counter Checklist</span>
              </button>

              <button
                type="button"
                onClick={() => setIsReportOpen(true)}
                className="min-h-[44px] py-3 px-4 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Zap className="size-4 fill-current" />
                <span>Report Bhav</span>
              </button>
            </div>
          </section>

          <TrapWarningCard
            note={marketZone.commonTrapNote}
            zoneName={marketZone.name}
            typicalCardFee={marketZone.typicalCardFee}
          />

          <section className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-muted flex items-center gap-2">
              <Clock className="size-4 text-bhav-emerald-light" />
              <span>Recent Shop Quotes in {marketZone.name}</span>
            </h2>

            {recentQuotes.length === 0 ? (
              <div className="p-6 rounded-xl bg-surface/50 border border-hairline text-center text-xs text-muted">
                No recent shop reports logged for {marketZone.name}. Help fellow shoppers by dropping a quick quote.
              </div>
            ) : (
              <div className="space-y-2.5">
                {recentQuotes.map((q) => (
                  <div
                    key={q.id}
                    className="p-4 rounded-xl bg-surface border border-hairline flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <h3 className="font-semibold text-foreground text-sm">{q.shopName}</h3>
                      <p className="text-muted text-[11px]">{q.building}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span
                          className={`text-[11px] px-2 py-0.5 rounded-lg font-medium ${
                            q.stockStatus === "IN_STOCK"
                              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                              : q.stockStatus === "LOW_STOCK"
                              ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                              : "bg-slate-700/40 text-slate-300 border border-slate-600/50"
                          }`}
                        >
                          {q.stockStatus === "IN_STOCK"
                            ? "In Stock"
                            : q.stockStatus === "LOW_STOCK"
                            ? "Low Stock"
                            : "Check First"}
                        </span>
                        <span className="text-muted text-[11px]">{formatTimeAgo(q.reportedAt)}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-base font-mono font-bold text-foreground block">
                        {formatINR(q.price)}
                      </span>
                      <span className="text-[11px] text-muted">
                        {q.includesGst ? "Incl. 18% GST" : "Pre-Tax"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </main>

        <CounterShieldModal
          isOpen={isShieldOpen}
          onClose={() => setIsShieldOpen(false)}
          itemName={item.name}
          zoneName={marketZone.name}
          checklist={counterDefenseChecklist}
          medianPrice={corridor.medianPrice}
          cashEstimate={corridor.cashExpectedPrice}
        />

        <QuickCaptureModal
          isOpen={isReportOpen}
          onClose={() => setIsReportOpen(false)}
          items={[item]}
          zones={[marketZone]}
          defaultZone={marketZone}
          preselectedItemSlug={item.slug}
          onReportSuccess={() => fetchDetail()}
        />
      </div>
    </MotionConfig>
  );
}
