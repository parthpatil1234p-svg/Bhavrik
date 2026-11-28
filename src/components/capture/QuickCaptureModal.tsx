"use client";

import React, { useState } from "react";
import { X, Zap, Camera, Check, AlertCircle } from "lucide-react";
import { Item, MarketZone, StockStatus } from "@/types";

interface QuickCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: Item[];
  zones: MarketZone[];
  defaultZone: MarketZone;
  preselectedItemSlug?: string;
  onReportSuccess: () => void;
}

export function QuickCaptureModal({
  isOpen,
  onClose,
  items,
  zones,
  defaultZone,
  preselectedItemSlug,
  onReportSuccess,
}: QuickCaptureModalProps) {
  const [selectedItemSlug, setSelectedItemSlug] = useState<string>(
    preselectedItemSlug || items[0]?.slug || ""
  );
  const [selectedZoneSlug, setSelectedZoneSlug] = useState<string>(defaultZone.slug);
  const [shopName, setShopName] = useState("");
  const [basePrice, setBasePrice] = useState("");
  const [includesGst, setIncludesGst] = useState(true);
  const [stockStatus, setStockStatus] = useState<StockStatus>("IN_STOCK");
  const [cashDiscountGiven, setCashDiscountGiven] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Simulated OCR Slip Parse State
  const [isScanningOCR, setIsScanningOCR] = useState(false);

  if (!isOpen) return null;

  const handleSimulateOCR = async () => {
    setIsScanningOCR(true);
    setErrorMsg("");

    try {
      const mockSlipText = `ESTIMATE MEMO\nCOST TO COST COMPUTER\nNEHRU PLACE\nITEM: ${selectedItemSlug}\nTOTAL AMOUNT: RS. 27100/- INCL 18% GST`;
      
      const res = await fetch("/api/ocr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: mockSlipText }),
      });

      const json = await res.json();
      if (json.success && json.data) {
        if (json.data.detectedShop) setShopName(json.data.detectedShop);
        if (json.data.extractedTotal) setBasePrice(String(json.data.extractedTotal));
        setIncludesGst(true);
      }
    } catch {
      setErrorMsg("Could not parse slip text automatically. Please enter price manually.");
    } finally {
      setIsScanningOCR(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const priceNum = parseFloat(basePrice);
    if (isNaN(priceNum) || priceNum <= 0) {
      setErrorMsg("Please enter a valid price in ₹.");
      return;
    }

    if (!shopName.trim()) {
      setErrorMsg("Please provide the shop or vendor name.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemSlug: selectedItemSlug,
          zoneSlug: selectedZoneSlug,
          shopName: shopName.trim(),
          basePrice: priceNum,
          includesGst,
          stockStatus,
          cashDiscountGiven,
        }),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || "Failed to record price report.");
      }

      setSuccessMsg("🎉 Bhav recorded! Live market corridor updated.");
      setTimeout(() => {
        onReportSuccess();
        onClose();
      }, 1000);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error submitting report.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl p-5 md:p-6 overflow-hidden">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Zap className="w-5 h-5 fill-current" />
          </div>
          <div>
            <h3 className="font-display font-bold text-lg text-white">10-Second Field Report</h3>
            <p className="text-xs text-slate-400">Drop the real price paid or quoted right now.</p>
          </div>
        </div>

        {/* OCR Scan Helper Action */}
        <div className="mb-4 p-3 rounded-xl bg-slate-800/40 border border-slate-700/60 flex items-center justify-between gap-3">
          <div className="text-xs">
            <span className="font-semibold text-slate-200 block">Got a printed slip / estimate?</span>
            <span className="text-[11px] text-slate-400">Auto-extract price & shop name</span>
          </div>
          <button
            type="button"
            onClick={handleSimulateOCR}
            disabled={isScanningOCR}
            className="px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 text-xs font-semibold border border-emerald-500/30 flex items-center gap-1.5 transition-colors disabled:opacity-50"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>{isScanningOCR ? "Scanning..." : "Snap Slip"}</span>
          </button>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Fast Submission Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Target Item Selection */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Product</label>
            <select
              value={selectedItemSlug}
              onChange={(e) => setSelectedItemSlug(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:ring-2 focus:ring-emerald-500/50 outline-none"
            >
              {items.map((i) => (
                <option key={i.slug} value={i.slug}>
                  {i.brand} {i.name}
                </option>
              ))}
            </select>
          </div>

          {/* Market Zone */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Market Zone</label>
            <select
              value={selectedZoneSlug}
              onChange={(e) => setSelectedZoneSlug(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:ring-2 focus:ring-emerald-500/50 outline-none"
            >
              {zones.map((z) => (
                <option key={z.slug} value={z.slug}>
                  {z.name} ({z.city})
                </option>
              ))}
            </select>
          </div>

          {/* Shop Name */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Shop / Vendor Name</label>
            <input
              type="text"
              placeholder="e.g. Cost to Cost, Modi Tower"
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:ring-2 focus:ring-emerald-500/50 outline-none"
              required
            />
          </div>

          {/* Price (₹) & GST toggle */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Price (₹)</label>
              <input
                type="number"
                placeholder="27100"
                value={basePrice}
                onChange={(e) => setBasePrice(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 font-mono text-sm focus:ring-2 focus:ring-emerald-500/50 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Tax Included?</label>
              <button
                type="button"
                onClick={() => setIncludesGst(!includesGst)}
                className={`w-full py-2 rounded-xl text-xs font-semibold border transition-colors ${
                  includesGst
                    ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                    : "bg-slate-800 text-slate-400 border-slate-700"
                }`}
              >
                {includesGst ? "18% GST Included" : "Pre-Tax / Cash Only"}
              </button>
            </div>
          </div>

          {/* Stock Condition */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Availability Status</label>
            <div className="grid grid-cols-3 gap-2 text-[11px]">
              {(["IN_STOCK", "LOW_STOCK", "CHECK_FIRST"] as StockStatus[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStockStatus(st)}
                  className={`py-1.5 rounded-lg border font-medium text-center transition-all ${
                    stockStatus === st
                      ? "bg-emerald-500/20 border-emerald-500 text-emerald-300"
                      : "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  {st === "IN_STOCK" ? "In Stock" : st === "LOW_STOCK" ? "1-2 Left" : "Check First"}
                </button>
              ))}
            </div>
          </div>

          {/* Submit Action */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-2 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs tracking-wide transition-all shadow-lg shadow-emerald-950/40 active:scale-[0.99] disabled:opacity-50"
          >
            {isSubmitting ? "Recording Quote..." : "Drop Bhav Now"}
          </button>
        </form>
      </div>
    </div>
  );
}
