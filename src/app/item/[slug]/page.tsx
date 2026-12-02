import React, { Suspense } from "react";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { ItemDetailClient } from "@/components/item/ItemDetailClient";

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ zone?: string }>;
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { zone } = await searchParams;
  const detail = db.getItemBySlug(slug, zone || "nehru-place");

  if (!detail) {
    return {
      title: "Product Not Found",
      description: "Requested hardware item was not found in the Bhavrik catalog.",
    };
  }

  const { item, marketZone, corridor } = detail;
  const priceText =
    corridor.medianPrice > 0
      ? `Verified walk-in rate ₹${corridor.medianPrice.toLocaleString("en-IN")} (incl. 18% GST)`
      : `Reference MSRP ₹${item.typicalMsrp.toLocaleString("en-IN")}`;

  return {
    title: `${item.brand} ${item.name} Price in ${marketZone.name}`,
    description: `${priceText} at ${marketZone.name}, ${marketZone.city}. Check live shop stock, verbal cash vs. GST billing breakdown, and counter checklist.`,
    alternates: {
      canonical: `/item/${item.slug}`,
    },
    openGraph: {
      title: `${item.brand} ${item.name} — ${marketZone.name} Ground Rate`,
      description: `${priceText}. Verified by walk-in shoppers on Bhavrik.`,
    },
  };
}

export default async function ItemDetailPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { zone } = await searchParams;
  const detail = db.getItemBySlug(slug, zone || "nehru-place");

  const productSchema =
    detail && detail.corridor.medianPrice > 0
      ? {
          "@context": "https://schema.org",
          "@type": "Product",
          name: `${detail.item.brand} ${detail.item.name}`,
          sku: detail.item.modelNumber || detail.item.slug,
          brand: {
            "@type": "Brand",
            name: detail.item.brand,
          },
          offers: {
            "@type": "AggregateOffer",
            priceCurrency: "INR",
            lowPrice: detail.corridor.minVerifiedPrice,
            highPrice: detail.corridor.maxVerifiedPrice,
            offerCount: detail.corridor.activeReportCount,
            availability:
              detail.corridor.latestStockStatus === "CHECK_FIRST"
                ? "https://schema.org/LimitedAvailability"
                : "https://schema.org/InStock",
          },
        }
      : null;

  return (
    <>
      {productSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
        />
      )}
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#090d16] flex items-center justify-center text-slate-300">
            <div className="flex items-center gap-2 font-mono text-sm">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              <span>Loading Market Intelligence...</span>
            </div>
          </div>
        }
      >
        <ItemDetailClient />
      </Suspense>
    </>
  );
}
