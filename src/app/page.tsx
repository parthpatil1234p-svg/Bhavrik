"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { MotionConfig, motion } from "framer-motion";
import { Search, TrendingUp, Store, AlertTriangle, RefreshCw, Zap, ShieldCheck } from "lucide-react";
import { MarketZone, Category, Item, ComputedPriceBand } from "@/types";
import { Header } from "@/components/layout/Header";
import { MobileNav } from "@/components/layout/MobileNav";
import { PriceCorridorCard } from "@/components/cards/PriceCorridorCard";
import { TrapWarningCard } from "@/components/cards/TrapWarningCard";
import { CounterShieldModal } from "@/components/counter/CounterShieldModal";
import { QuickCaptureModal } from "@/components/capture/QuickCaptureModal";

interface ItemWithCorridor extends Item {
  categoryName: string;
  categoryIcon: string;
  corridor: ComputedPriceBand;
}

export default function HomePage() {
  const [zones, setZones] = useState<MarketZone[]>([]);
  const [selectedZone, setSelectedZone] = useState<MarketZone | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [items, setItems] = useState<ItemWithCorridor[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [debouncedQuery, setDebouncedQuery] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [fetchError, setFetchError] = useState<string>("");

  const [isReportOpen, setIsReportOpen] = useState(false);
  const [reportPreselectedSlug, setReportPreselectedSlug] = useState<string | undefined>();
  const [shieldItemSlug, setShieldItemSlug] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 200);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const loadZones = useCallback(async () => {
    setFetchError("");
    try {
      const res = await fetch("/api/zones");
      const json = await res.json();
      if (!res.ok || !json.success || !json.data?.length) {
        throw new Error(json.error?.message || "Could not load market hubs.");
      }
      setZones(json.data);
      setSelectedZone((prev) => prev || json.data[0]);
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : "Failed to connect to Bhavrik market hubs.");
    }
  }, []);

  useEffect(() => {
    loadZones();
  }, [loadZones]);

  const fetchItems = useCallback(
    async (signal?: AbortSignal) => {
      if (!selectedZone) return;
      setIsLoading(true);
      setFetchError("");

      try {
        const params = new URLSearchParams();
        params.set("zone", selectedZone.slug);
        if (debouncedQuery.trim()) params.set("query", debouncedQuery.trim());
        if (selectedCategory !== "all") params.set("category", selectedCategory);

        const res = await fetch(`/api/items?${params.toString()}`, { signal });
        const json = await res.json();

        if (!res.ok || !json.success) {
          throw new Error(json.error?.message || "Failed to load local quotes.");
        }

        setItems(json.data.items);
        setCategories(json.data.categories);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setFetchError(err instanceof Error ? err.message : "Unable to sync live rates.");
        }
      } finally {
        if (!signal?.aborted) {
          setIsLoading(false);
        }
      }
    },
    [selectedZone, selectedCategory, debouncedQuery]
  );

  useEffect(() => {
    if (!selectedZone) return;
    const controller = new AbortController();
    fetchItems(controller.signal);
    return () => controller.abort();
  }, [selectedZone, fetchItems]);

  // Live aggregated telemetry strictly computed from loaded zone items
  const zonePulse = useMemo(() => {
    const verifiedItems = items.filter((i) => i.corridor.medianPrice > 0);
    const totalReports = verifiedItems.reduce((sum, i) => sum + i.corridor.activeReportCount, 0);
    const avgFreshness =
      verifiedItems.length > 0
        ? Math.round(
            verifiedItems.reduce((sum, i) => sum + i.corridor.freshnessPercentage, 0) /
              verifiedItems.length
          )
        : 0;
    const inStockItems = verifiedItems.filter(
      (i) => i.corridor.latestStockStatus === "IN_STOCK"
    ).length;

    return {
      totalReports,
      avgFreshness,
      inStockItems,
      verifiedCount: verifiedItems.length,
    };
  }, [items]);

  if (!selectedZone) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-canvas text-slate-300 p-4">
        {fetchError ? (
          <div className="max-w-sm text-center space-y-3 p-6 rounded-2xl bg-surface border border-red-500/30">
            <AlertTriangle className="size-8 text-amber-400 mx-auto" />
            <p className="text-sm text-foreground font-medium">{fetchError}</p>
            <button
              type="button"
              onClick={loadZones}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg bg-bhav-emerald hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
            >
              <RefreshCw className="size-3.5" />
              <span>Retry Connection</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 font-mono text-sm">
            <span className="size-2.5 rounded-full bg-emerald-400 animate-ping" />
            <span>Connecting to Indian Tech Mandis...</span>
          </div>
        )}
      </div>
    );
  }

  const activeShieldItem = items.find((i) => i.slug === shieldItemSlug);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-canvas text-foreground flex flex-col pb-24 sm:pb-12">
        <Header
          zones={zones}
          selectedZone={selectedZone}
          onSelectZone={(z) => setSelectedZone(z)}
          onOpenReport={() => {
            setReportPreselectedSlug(undefined);
            setIsReportOpen(true);
          }}
        />

        <main className="max-w-5xl mx-auto px-4 w-full flex-1 pt-6 space-y-6">
          {/* Asymmetric Live Mandi Command Strip */}
          <section className="space-y-4">
            <div className="rounded-2xl p-6 bg-surface border border-hairline shadow-card grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono">
                  <Store className="size-3.5" />
                  <span>
                    {selectedZone.name} ({selectedZone.city}) Verified Feed
                  </span>
                </div>

                <h1 className="text-2xl md:text-4xl font-display font-extrabold text-foreground tracking-[-0.02em] leading-tight">
                  Check Real Mandi Prices Before You Walk In
                </h1>

                <p className="text-sm text-muted leading-relaxed max-w-[65ch]">
                  Online listings miss shop stockouts and verbal quotes that leave out 18% GST. See what buyers actually paid today across Nehru Place, Lamington Road, and SP Road.
                </p>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setReportPreselectedSlug(undefined);
                      setIsReportOpen(true);
                    }}
                    className="min-h-[44px] px-4 py-2 rounded-lg bg-bhav-emerald hover:bg-emerald-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-transform active:scale-[0.98] cursor-pointer"
                  >
                    <Zap className="size-4 fill-current" />
                    <span>Drop 10s Field Quote</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const firstVerified = items.find((i) => i.corridor.medianPrice > 0) || items[0];
                      if (firstVerified) setShieldItemSlug(firstVerified.slug);
                    }}
                    className="min-h-[44px] px-4 py-2 rounded-lg bg-well hover:bg-slate-800 text-slate-200 text-xs font-semibold border border-hairline inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <ShieldCheck className="size-4 text-bhav-emerald-light" />
                    <span>Counter Defense Check</span>
                  </button>
                </div>
              </div>

              {/* Right Telemetry Panel: Computed Zone Pulse */}
              <div className="lg:col-span-5 grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-well border border-hairline">
                  <span className="text-[11px] uppercase tracking-wide text-muted block">
                    Live Quotes
                  </span>
                  <span className="text-2xl font-mono font-bold text-foreground mt-1 block">
                    {zonePulse.totalReports}
                  </span>
                  <span className="text-[11px] text-emerald-300 font-mono">
                    {zonePulse.verifiedCount}/{items.length} items backed
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-well border border-hairline">
                  <span className="text-[11px] uppercase tracking-wide text-muted block">
                    Avg Freshness
                  </span>
                  <span className="text-2xl font-mono font-bold text-bhav-emerald-light mt-1 block">
                    {zonePulse.avgFreshness}%
                  </span>
                  <span className="text-[11px] text-muted font-mono">Decay-weighted</span>
                </div>

                <div className="p-3.5 rounded-xl bg-well border border-hairline">
                  <span className="text-[11px] uppercase tracking-wide text-muted block">
                    Ready In Stock
                  </span>
                  <span className="text-2xl font-mono font-bold text-foreground mt-1 block">
                    {zonePulse.inStockItems}
                  </span>
                  <span className="text-[11px] text-muted font-mono">Confirmed on shelf</span>
                </div>

                <div className="p-3.5 rounded-xl bg-well border border-hairline">
                  <span className="text-[11px] uppercase tracking-wide text-muted block">
                    Card Swipe Trap
                  </span>
                  <span className="text-2xl font-mono font-bold text-amber-300 mt-1 block">
                    +{selectedZone.typicalCardFee}%
                  </span>
                  <span className="text-[11px] text-muted font-mono">UPI stays 0%</span>
                </div>
              </div>
            </div>

            <TrapWarningCard
              note={selectedZone.commonTrapNote}
              zoneName={selectedZone.name}
              typicalCardFee={selectedZone.typicalCardFee}
            />
          </section>

          {/* Search & Category Filter Controls */}
          <section className="space-y-3" id="search-section">
            <div className="relative">
              <Search className="size-5 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                aria-label="Search market hardware"
                placeholder="Search RTX 4060, Ryzen 7600X, 1TB NVMe, Crucial RAM..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full min-h-[48px] pl-11 pr-4 py-3 rounded-xl bg-surface border border-hairline text-sm text-foreground placeholder-slate-500 outline-none shadow-inner"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === "all"
                    ? "bg-bhav-emerald text-white shadow-sm"
                    : "bg-surface border border-hairline text-muted hover:text-foreground"
                }`}
              >
                All Hardware
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setSelectedCategory(cat.slug)}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    selectedCategory === cat.slug
                      ? "bg-bhav-emerald text-white shadow-sm"
                      : "bg-surface border border-hairline text-muted hover:text-foreground"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </section>

          {fetchError && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-200 text-xs flex items-center justify-between gap-3">
              <span>{fetchError}</span>
              <button
                type="button"
                onClick={() => fetchItems()}
                className="px-3 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 font-semibold cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          {/* Live Items Grid */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-muted flex items-center gap-1.5">
                <TrendingUp className="size-4 text-bhav-emerald-light" />
                <span>Ground Truth Quotes in {selectedZone.name}</span>
              </h2>
              <span className="text-xs font-mono text-muted">{items.length} items tracked</span>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="h-64 rounded-2xl bg-surface/60 animate-pulse border border-hairline"
                  />
                ))}
              </div>
            ) : items.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {items.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: Math.min(idx * 0.04, 0.2) }}
                  >
                    <PriceCorridorCard
                      itemSlug={item.slug}
                      zoneSlug={selectedZone.slug}
                      name={item.name}
                      brand={item.brand}
                      categoryName={item.categoryName}
                      typicalMsrp={item.typicalMsrp}
                      corridor={item.corridor}
                      onOpenShield={(slug) => setShieldItemSlug(slug)}
                      onReportPrice={(slug) => {
                        setReportPreselectedSlug(slug);
                        setIsReportOpen(true);
                      }}
                    />
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center rounded-2xl bg-surface/50 border border-hairline">
                <p className="text-foreground font-medium text-sm">No hardware matched your search.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("all");
                  }}
                  className="mt-2 min-h-[40px] px-3 text-xs text-bhav-emerald-light hover:underline cursor-pointer"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </section>
        </main>

        {/* Counter Defense Modal */}
        {activeShieldItem && (
          <CounterShieldModal
            isOpen={Boolean(shieldItemSlug)}
            onClose={() => setShieldItemSlug(null)}
            itemName={activeShieldItem.name}
            zoneName={selectedZone.name}
            checklist={[
              {
                id: "chk_gst",
                title: "Confirm Official 18% GST Invoice",
                description: `Make sure the ₹${activeShieldItem.corridor.medianPrice.toLocaleString(
                  "en-IN"
                )} rate includes tax. Without an invoice, RMA warranty claims in India are frequently denied.`,
                critical: true,
              },
              {
                id: "chk_seal",
                title: "Check Holographic Tamper-Proof Sticker",
                description:
                  "Inspect the manufacturer tape on both sides of the box before the shop staff unboxes it.",
                critical: true,
              },
              {
                id: "chk_card",
                title: "Verify UPI vs Card Surcharge",
                description:
                  "UPI is 0% surcharge. Ask clearly: 'Bhaiyya card swipe par extra charge toh nahi hai?'",
                critical: false,
              },
            ]}
            medianPrice={activeShieldItem.corridor.medianPrice}
            cashEstimate={activeShieldItem.corridor.cashExpectedPrice}
          />
        )}

        {/* 10-Second Field Report Modal */}
        <QuickCaptureModal
          isOpen={isReportOpen}
          onClose={() => setIsReportOpen(false)}
          items={items}
          zones={zones}
          defaultZone={selectedZone}
          preselectedItemSlug={reportPreselectedSlug}
          onReportSuccess={() => fetchItems()}
        />

        {/* Bottom Navigation for Mobile */}
        <MobileNav
          onOpenReport={() => {
            setReportPreselectedSlug(undefined);
            setIsReportOpen(true);
          }}
          onScrollToSearch={() => {
            const el = document.getElementById("search-section");
            if (el) el.scrollIntoView({ behavior: "smooth" });
          }}
        />
      </div>
    </MotionConfig>
  );
}
