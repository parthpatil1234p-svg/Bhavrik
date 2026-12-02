"use client";

import React, { useEffect, useRef, useState } from "react";
import { X, Zap, Camera, Check, AlertCircle, FileText } from "lucide-react";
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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [showSlipPaste, setShowSlipPaste] = useState(false);
  const [slipText, setSlipText] = useState("");
  const [attachedPhotoName, setAttachedPhotoName] = useState<string>("");
  const [isScanningOCR, setIsScanningOCR] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSelectedItemSlug(preselectedItemSlug || items[0]?.slug || "");
      setSelectedZoneSlug(defaultZone.slug);
      setErrorMsg("");
      setSuccessMsg("");
    }
  }, [isOpen, preselectedItemSlug, items, defaultZone.slug]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selectedItemObj = items.find((i) => i.slug === selectedItemSlug);
  const parsedNumericPrice = parseFloat(basePrice);
  const gstRate = selectedItemObj?.standardGSTRate ?? 18;
  const projectedFinalWithGst =
    Number.isFinite(parsedNumericPrice) && parsedNumericPrice > 0
      ? includesGst
        ? Math.round(parsedNumericPrice)
        : Math.round(parsedNumericPrice * (1 + gstRate / 100))
      : 0;

  const parseSlipViaApi = async (textToParse: string) => {
    setIsScanningOCR(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/ocr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: textToParse }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || "Could not parse slip text.");
      }

      if (json.data.detectedShop) setShopName(json.data.detectedShop);
      if (json.data.extractedTotal) setBasePrice(String(json.data.extractedTotal));
      if (json.data.detectedItemSlug && items.some((i) => i.slug === json.data.detectedItemSlug)) {
        setSelectedItemSlug(json.data.detectedItemSlug);
      }
      setIncludesGst(true);
      setShowSlipPaste(false);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Could not parse slip text automatically. Please enter price manually."
      );
    } finally {
      setIsScanningOCR(false);
    }
  };

  const handlePhotoSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAttachedPhotoName(file.name);
    if (!slipText) {
      setShowSlipPaste(true);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const priceNum = parseFloat(basePrice);
    if (!Number.isFinite(priceNum) || priceNum < 50 || priceNum > 1000000) {
      setErrorMsg("Please enter a realistic price between ₹50 and ₹10,00,000.");
      return;
    }

    if (shopName.trim().length < 2) {
      setErrorMsg("Please provide the shop or vendor name (at least 2 characters).");
      return;
    }

    setIsSubmitting(true);

    try {
      const idempotencyKey =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random()}`;

      const res = await fetch("/api/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey,
        },
        body: JSON.stringify({
          itemSlug: selectedItemSlug,
          zoneSlug: selectedZoneSlug,
          shopName: shopName.trim(),
          basePrice: priceNum,
          includesGst,
          stockStatus,
          cashDiscountGiven: !includesGst,
          proofPhotoBase64: attachedPhotoName || undefined,
        }),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || "Failed to record price report.");
      }

      setSuccessMsg(json.data.message || "Bhav recorded. Live market corridor updated.");
      setShopName("");
      setBasePrice("");
      setAttachedPhotoName("");
      setSlipText("");
      setTimeout(() => {
        onReportSuccess();
        onClose();
      }, 900);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error submitting report.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      data-slot="quick-capture-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-capture-title"
    >
      <div className="relative w-full max-w-md rounded-2xl bg-surface border border-hairline shadow-card p-6 overflow-hidden max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 min-w-[44px] min-h-[44px] flex items-center justify-center text-muted hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          aria-label="Close Modal"
        >
          <X className="size-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-2.5 mb-4 pr-10">
          <div className="size-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-bhav-emerald-light shrink-0">
            <Zap className="size-5 fill-current" />
          </div>
          <div>
            <h3 id="quick-capture-title" className="font-display font-bold text-lg text-foreground leading-snug">
              10-Second Field Report
            </h3>
            <p className="text-xs text-muted">Drop the real price paid or quoted right now.</p>
          </div>
        </div>

        {/* Photo / Quotation Slip Helper */}
        <div className="relative mb-4 p-3 rounded-xl bg-well border border-hairline space-y-2.5 overflow-hidden">
          {isScanningOCR && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent animate-laser-scan"
            />
          )}

          <div className="flex items-center justify-between gap-2">
            <div className="text-xs">
              <span className="font-semibold text-foreground block">Got a slip, bill, or WhatsApp quote?</span>
              <span className="text-[11px] text-muted">
                {attachedPhotoName ? `Attached: ${attachedPhotoName}` : "Snap tag or paste quote text"}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handlePhotoSelected}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[38px] px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-hairline flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Camera className="size-3.5" />
                <span>Photo</span>
              </button>
              <button
                type="button"
                onClick={() => setShowSlipPaste(!showSlipPaste)}
                className="min-h-[38px] px-2.5 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 text-xs font-semibold border border-emerald-500/30 flex items-center gap-1 transition-colors cursor-pointer"
              >
                <FileText className="size-3.5" />
                <span>Parse Slip</span>
              </button>
            </div>
          </div>

          {showSlipPaste && (
            <div className="space-y-2 pt-2 border-t border-hairline">
              <textarea
                rows={3}
                value={slipText}
                onChange={(e) => setSlipText(e.target.value)}
                placeholder="Paste bill/WhatsApp quote text (e.g., Cost to Cost - RTX 4060 Total Rs. 26900 incl GST)"
                className="w-full px-3 py-2 rounded-lg bg-canvas border border-hairline text-xs text-foreground placeholder-slate-500 outline-none"
              />
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() =>
                    parseSlipViaApi(
                      `ESTIMATE MEMO\nCOST TO COST COMPUTER\nNEHRU PLACE\nITEM: ZOTAC RTX 4060\nTOTAL AMOUNT: RS. 26900/- INCL 18% GST`
                    )
                  }
                  disabled={isScanningOCR}
                  className="text-[11px] text-muted hover:text-emerald-300 underline cursor-pointer"
                >
                  Try sample Nehru Place slip
                </button>
                <button
                  type="button"
                  onClick={() => parseSlipViaApi(slipText)}
                  disabled={isScanningOCR || !slipText.trim()}
                  className="px-3 py-1.5 rounded-lg bg-bhav-emerald hover:bg-emerald-500 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                >
                  {isScanningOCR ? "Extracting..." : "Auto-Fill"}
                </button>
              </div>
            </div>
          )}
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
            <Check className="size-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label htmlFor="report-item" className="block text-xs font-medium text-slate-300 mb-1">
              Product
            </label>
            <select
              id="report-item"
              value={selectedItemSlug}
              onChange={(e) => setSelectedItemSlug(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-well border border-hairline text-foreground text-xs outline-none"
            >
              {items.map((i) => (
                <option key={i.slug} value={i.slug}>
                  {i.brand} {i.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="report-zone" className="block text-xs font-medium text-slate-300 mb-1">
              Market Zone
            </label>
            <select
              id="report-zone"
              value={selectedZoneSlug}
              onChange={(e) => setSelectedZoneSlug(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-well border border-hairline text-foreground text-xs outline-none"
            >
              {zones.map((z) => (
                <option key={z.slug} value={z.slug}>
                  {z.name} ({z.city})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="report-shop" className="block text-xs font-medium text-slate-300 mb-1">
              Shop / Vendor Name
            </label>
            <input
              id="report-shop"
              type="text"
              placeholder="e.g. Cost to Cost, Modi Tower"
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-well border border-hairline text-foreground text-xs outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="report-price" className="block text-xs font-medium text-slate-300 mb-1">
                Price (₹)
              </label>
              <input
                id="report-price"
                type="number"
                min={50}
                max={1000000}
                placeholder="27100"
                value={basePrice}
                onChange={(e) => setBasePrice(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-well border border-hairline text-foreground font-mono text-sm outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Tax Included?</label>
              <button
                type="button"
                onClick={() => setIncludesGst(!includesGst)}
                className={`w-full min-h-[44px] py-2 px-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  includesGst
                    ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                    : "bg-amber-500/15 text-amber-300 border-amber-500/35"
                }`}
              >
                {includesGst ? "18% GST Included" : "Pre-Tax / Cash Only"}
              </button>
            </div>
          </div>

          {/* Live GST Counter Shock Preview */}
          {projectedFinalWithGst > 0 && !includesGst && (
            <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[11px] font-mono text-amber-200 flex items-center justify-between">
              <span>With {gstRate}% GST Invoice:</span>
              <span className="font-bold text-amber-300">₹{projectedFinalWithGst.toLocaleString("en-IN")}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Availability Status</label>
            <div className="grid grid-cols-3 gap-2 text-[11px]">
              {(["IN_STOCK", "LOW_STOCK", "CHECK_FIRST"] as StockStatus[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStockStatus(st)}
                  className={`min-h-[44px] py-1.5 rounded-lg border font-medium text-center transition-colors cursor-pointer ${
                    stockStatus === st
                      ? "bg-emerald-500/20 border-emerald-500 text-emerald-300"
                      : "bg-well border-hairline text-muted hover:border-slate-600"
                  }`}
                >
                  {st === "IN_STOCK" ? "In Stock" : st === "LOW_STOCK" ? "1-2 Left" : "Check First"}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full min-h-[48px] mt-2 py-3 rounded-lg bg-bhav-emerald hover:bg-emerald-500 text-white font-semibold text-xs tracking-wide transition-transform active:scale-[0.99] disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? "Recording Quote..." : "Drop Bhav Now"}
          </button>
        </form>
      </div>
    </div>
  );
}
