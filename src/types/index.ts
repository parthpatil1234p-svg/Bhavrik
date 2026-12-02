export type StockStatus = "IN_STOCK" | "LOW_STOCK" | "CHECK_FIRST";
export type ConfidenceGrade = "HIGH" | "MEDIUM" | "STALE";

export interface MarketZone {
  id: string;
  slug: string;
  name: string;
  city: string;
  state: string;
  latitude: number;
  longitude: number;
  commonTrapNote: string;
  typicalCardFee: number;
}

export interface Shop {
  id: string;
  marketZoneId: string;
  name: string;
  buildingOrBlock: string;
  shopNumber: string;
  phone?: string;
  isVerified: boolean;
  reputationScore: number;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  icon: string;
}

export interface Item {
  id: string;
  slug: string;
  categoryId: string;
  brand: string;
  name: string;
  modelNumber?: string;
  standardGSTRate: number;
  typicalMsrp: number;
  warrantyYears: number;
}

export interface PriceReport {
  id: string;
  itemId: string;
  shopId: string;
  marketZoneId: string;
  basePrice: number;
  finalPriceWithTax: number;
  includesGst: boolean;
  cashDiscountGiven: boolean;
  cardSurchargeFee: number;
  stockStatus: StockStatus;
  isSealedPack: boolean;
  hasTaxInvoice: boolean;
  proofPhotoUrl?: string;
  ocrExtractedText?: string;
  freshnessScore: number;
  corroborationScore: number;
  isOutlier: boolean;
  reportedAt: string;
  createdAt: string;
}

export interface ComputedPriceBand {
  itemId: string;
  marketZoneId: string;
  minVerifiedPrice: number;
  medianPrice: number;
  maxVerifiedPrice: number;
  cashExpectedPrice: number;
  gstInvoicePrice: number;
  activeReportCount: number;
  confidenceGrade: ConfidenceGrade;
  freshnessPercentage: number;
  lastVerifiedMinutesAgo: number;
  latestStockStatus?: StockStatus;
}

export interface CounterChecklistItem {
  id: string;
  title: string;
  description: string;
  critical: boolean;
}

export interface RapidReportInput {
  itemSlug: string;
  zoneSlug: string;
  shopName: string;
  basePrice: number;
  includesGst: boolean;
  stockStatus: StockStatus;
  cashDiscountGiven?: boolean;
  proofPhotoBase64?: string;
}

export interface OCRResult {
  detectedShop?: string;
  detectedItem?: string;
  detectedItemSlug?: string;
  extractedTotal?: number;
  extractedGst?: number;
  confidence: number;
  rawTextSnippet: string;
}
