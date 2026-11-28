"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ShieldCheck, Zap, Store, Clock, CheckCircle2, AlertTriangle } from "lucide-react";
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

export default function ItemDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;

  const [data, setData] = useState<ItemDetailData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isShieldOpen, setIsShieldOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);

  const fetchDetail = async () => {
    try {
      const res = await fetch(`/api/items/${slug}`);
      const json = await res.json();
      if (json.success) {
        setData(json.data);
      }
    } catch (err) {
      console.error("Failed to load item detail:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (slug) {
      fetchDetail();
    }
  }, [slug]);

  if (isLoading || !data) {
    return (
      <div className="min-h-screen bg-[#090d16] flex items-center justify-center text-slate-300">
        <div className="flex items-center gap-2 font-mono text-sm">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
          <span>Verifying Local Market Quotes...</span>
        </div>
      </div>
    );
  }

  const { item, marketZone, corridor, counterDefenseChecklist, recentQuotes } = data;

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col pb-20">
      {/* Top Header */}
      <header className="sticky top-0 z-30 w-full border-b border-slate-800 bg-[#090d16]/90 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Market</span>
          </Link>

          <div className="flex items-center gap-1 text-xs text-slate-300 font-medium">
            <Store className="w-3.5 h-3.5 text-emerald-400" />
            <span>{marketZone.name}</span>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 w-full flex-1 pt-5 space-y-6">
        {/* Product Card & Asli Ground Rate */}
        <section className="rounded-2xl bg-slate-900 border border-slate-800 p-5 md:p-6 shadow-xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-md border border-emerald-500/20">
              {item.brand} • {data.category?.name || "Hardware"}
            </span>
            <FreshnessBadge
              score={corridor.freshnessPercentage / 100}
              minutesAgo={corridor.lastVerifiedMinutesAgo}
            />
          </div>

          <h1 className="text-xl md:text-2xl font-display font-extrabold text-white leading-snug">
            {item.name}
          </h1>

          {/* Rate Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
            <div className="p-4 rounded-xl bg-[#0b0f19] border border-slate-800 space-y-1">
              <span className="text-xs text-slate-400 block font-medium">
                Asli Ground Rate (भाव with 18% GST)
              </span>
              <span className="text-3xl font-mono font-black text-emerald-400">
                {formatINR(corridor.medianPrice)}
              </span>
              <p className="text-[11px] text-slate-500">Official tax bill corridor</p>
            </div>

            <div className="p-4 rounded-xl bg-[#0b0f19] border border-slate-800 space-y-1">
              <span className="text-xs text-slate-400 block font-medium">
                Verbal Pre-Tax Quote (Cash Estimate)
              </span>
              <span className="text-3xl font-mono font-black text-amber-300">
                {formatINR(corridor.cashExpectedPrice)}
              </span>
              <p className="text-[11px] text-amber-400/80">Often quoted verbally before billing</p>
            </div>
          </div>

          {/* Counter Defense Button */}
          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={() => setIsShieldOpen(true)}
              className="flex-1 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/40 transition-transform active:scale-[0.99]"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Open At-Counter Checklist</span>
            </button>

            <button
              onClick={() => setIsReportOpen(true)}
              className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Zap className="w-4 h-4 fill-current" />
              <span>Report Bhav</span>
            </button>
          </div>
        </section>

        {/* Local Trap Warning */}
        <TrapWarningCard note={marketZone.commonTrapNote} zoneName={marketZone.name} />

        {/* Chronological Shop Quotes */}
        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-400" />
            <span>Recent Shop Quotes in {marketZone.name}</span>
          </h2>

          <div className="space-y-2.5">
            {recentQuotes.map((q) => (
              <div
                key={q.id}
                className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3 text-xs"
              >
                <div>
                  <h3 className="font-semibold text-slate-200 text-sm">{q.shopName}</h3>
                  <p className="text-slate-400 text-[11px]">{q.building}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                        q.stockStatus === "IN_STOCK"
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                          : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                      }`}
                    >
                      {q.stockStatus === "IN_STOCK" ? "In Stock" : "Low Stock"}
                    </span>
                    <span className="text-slate-500 text-[10px]">{formatTimeAgo(q.reportedAt)}</span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-base font-mono font-bold text-white block">
                    {formatINR(q.price)}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {q.includesGst ? "Incl. 18% GST" : "Pre-Tax"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Counter Defense Modal */}
      <CounterShieldModal
        isOpen={isShieldOpen}
        onClose={() => setIsShieldOpen(false)}
        itemName={item.name}
        zoneName={marketZone.name}
        checklist={counterDefenseChecklist}
        medianPrice={corridor.medianPrice}
        cashEstimate={corridor.cashExpectedPrice}
      />

      {/* 10-Second Field Report Modal */}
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
  );
}
