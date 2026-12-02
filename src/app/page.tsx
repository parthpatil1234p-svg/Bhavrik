"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Search, TrendingUp, Store, AlertTriangle, RefreshCw } from "lucide-react";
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

  // Modal States
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [reportPreselectedSlug, setReportPreselectedSlug] = useState<string | undefined>();
  const [shieldItemSlug, setShieldItemSlug] = useState<string | null>(null);

  // Debounce search input (200ms) for smooth responsiveness without request storms
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 200);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch initial market zones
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

  if (!selectedZone) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#090d16] text-slate-300 p-4">
        {fetchError ? (
          <div className="max-w-sm text-center space-y-3 p-6 rounded-2xl bg-slate-900 border border-red-500/30">
            <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto" />
            <p className="text-sm text-slate-200 font-medium">{fetchError}</p>
            <button
              onClick={loadZones}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry Connection</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 font-mono text-sm">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <span>Connecting to Indian Tech Mandis...</span>
          </div>
        )}
      </div>
    );
  }

  const activeShieldItem = items.find((i) => i.slug === shieldItemSlug);

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col pb-24 sm:pb-12">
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
        {/* Hero Section with Live Market Trap Notice */}
        <section className="space-y-4">
          <div className="rounded-2xl p-5 md:p-7 bg-gradient-to-br from-slate-900 via-[#0e1626] to-[#090d16] border border-slate-800 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono">
                <Store className="w-3.5 h-3.5" />
                <span>{selectedZone.name} ({selectedZone.city}) Verified Feed</span>
              </div>

              <h1 className="text-2xl md:text-4xl font-display font-extrabold text-white tracking-tight leading-tight">
                Walk-In Reality Check for Real Market Buyers
              </h1>

              <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
                Online stores hide physical stockouts, and shops quote pre-tax verbal estimates. Bhavrik gives you crowd-corroborated ground truth rates before stepping out and at the shop counter.
              </p>
            </div>
          </div>

          <TrapWarningCard note={selectedZone.commonTrapNote} zoneName={selectedZone.name} />
        </section>

        {/* Search & Category Filter Controls */}
        <section className="space-y-3" id="search-section">
          <div className="relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              aria-label="Search market hardware"
              placeholder="Search RTX 4060, Ryzen 7600X, 1TB NVMe, Crucial RAM..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full min-h-[48px] pl-11 pr-4 py-3 rounded-xl bg-slate-900/90 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 shadow-inner"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            <button
              onClick={() => setSelectedCategory("all")}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                selectedCategory === "all"
                  ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/40"
                  : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200"
              }`}
            >
              All Hardware
            </button>
            {categories.map((cat) => (
              <button
                key={cat.slug}
                onClick={() => setSelectedCategory(cat.slug)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === cat.slug
                    ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/40"
                    : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </section>

        {/* Inline Error State */}
        {fetchError && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-200 text-xs flex items-center justify-between gap-3">
            <span>{fetchError}</span>
            <button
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
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span>Ground Truth Quotes in {selectedZone.name}</span>
            </h2>
            <span className="text-xs font-mono text-slate-500">{items.length} items tracked</span>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-56 rounded-2xl bg-slate-900/50 animate-pulse border border-slate-800/80" />
              ))}
            </div>
          ) : items.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {items.map((item) => (
                <PriceCorridorCard
                  key={item.id}
                  itemSlug={item.slug}
                  zoneSlug={selectedZone.slug}
                  name={item.name}
                  brand={item.brand}
                  categoryName={item.categoryName}
                  corridor={item.corridor}
                  onOpenShield={(slug) => setShieldItemSlug(slug)}
                  onReportPrice={(slug) => {
                    setReportPreselectedSlug(slug);
                    setIsReportOpen(true);
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="p-8 text-center rounded-2xl bg-slate-900/40 border border-slate-800">
              <p className="text-slate-300 font-medium text-sm">No hardware matched your search.</p>
              <button
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("all");
                }}
                className="mt-2 text-xs text-emerald-400 hover:underline cursor-pointer"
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
  );
}
