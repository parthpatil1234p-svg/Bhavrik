import fs from "fs";
import path from "path";
import { MarketZone, Shop, Category, Item, PriceReport, ComputedPriceBand, RapidReportInput } from "@/types";
import { SEED_MARKET_ZONES, SEED_SHOPS, SEED_CATEGORIES, SEED_ITEMS, SEED_REPORTS } from "./seed-data";
import { computePriceCorridor } from "./scoring/corridor";
import { validatePriceBounds } from "./scoring/anomaly";
import { calculateFreshnessWeight } from "./scoring/decay";

interface DatabaseStore {
  marketZones: MarketZone[];
  shops: Shop[];
  categories: Category[];
  items: Item[];
  priceReports: PriceReport[];
}

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "bhavrik.db.json");

/**
 * Bhavrik Data Repository Singleton
 * Provides instant in-memory query performance with persistent JSON backup.
 * 100% resilient across dev, production, and cold-starts.
 */
class BhavrikRepository {
  private store: DatabaseStore;

  constructor() {
    this.store = this.loadInitialStore();
  }

  private loadInitialStore(): DatabaseStore {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, "utf-8");
        const parsed = JSON.parse(raw);
        if (parsed.items && parsed.priceReports) {
          return parsed;
        }
      }
    } catch {
      // Fallback gracefully to default seed if file read fails
    }

    const defaultStore: DatabaseStore = {
      marketZones: [...SEED_MARKET_ZONES],
      shops: [...SEED_SHOPS],
      categories: [...SEED_CATEGORIES],
      items: [...SEED_ITEMS],
      priceReports: [...SEED_REPORTS],
    };

    this.saveStore(defaultStore);
    return defaultStore;
  }

  private saveStore(storeToSave: DatabaseStore = this.store): void {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(storeToSave, null, 2), "utf-8");
    } catch (err) {
      console.warn("Could not persist data/bhavrik.db.json (running in-memory):", err);
    }
  }

  // --- Read Operations ---

  public getMarketZones(): MarketZone[] {
    return [...this.store.marketZones];
  }

  public getMarketZoneBySlug(slug: string): MarketZone | undefined {
    return this.store.marketZones.find((z) => z.slug === slug);
  }

  public getCategories(): Category[] {
    return [...this.store.categories];
  }

  public getItems(zoneSlug?: string, query?: string, categorySlug?: string) {
    const zone = zoneSlug ? this.getMarketZoneBySlug(zoneSlug) : this.store.marketZones[0];
    const targetZoneId = zone?.id || this.store.marketZones[0].id;

    let filtered = [...this.store.items];

    if (categorySlug) {
      const cat = this.store.categories.find((c) => c.slug === categorySlug);
      if (cat) {
        filtered = filtered.filter((i) => i.categoryId === cat.id);
      }
    }

    if (query && query.trim()) {
      const q = query.toLowerCase().trim();
      filtered = filtered.filter(
        (i) => i.name.toLowerCase().includes(q) || i.brand.toLowerCase().includes(q) || (i.modelNumber && i.modelNumber.toLowerCase().includes(q))
      );
    }

    return filtered.map((item) => {
      const category = this.store.categories.find((c) => c.id === item.categoryId);
      const corridor = computePriceCorridor(item.id, targetZoneId, this.store.priceReports, item.standardGSTRate);

      return {
        ...item,
        categoryName: category?.name || "General",
        categoryIcon: category?.icon || "Cpu",
        corridor,
      };
    });
  }

  public getItemBySlug(slug: string, zoneSlug?: string) {
    const item = this.store.items.find((i) => i.slug === slug);
    if (!item) return null;

    const zone = zoneSlug ? this.getMarketZoneBySlug(zoneSlug) : this.store.marketZones[0];
    const targetZone = zone || this.store.marketZones[0];

    const category = this.store.categories.find((c) => c.id === item.categoryId);
    const corridor = computePriceCorridor(item.id, targetZone.id, this.store.priceReports, item.standardGSTRate);

    // Get recent quotes in this zone
    const reports = this.store.priceReports
      .filter((r) => r.itemId === item.id && r.marketZoneId === targetZone.id && !r.isOutlier)
      .sort((a, b) => new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime())
      .map((r) => {
        const shop = this.store.shops.find((s) => s.id === r.shopId);
        return {
          id: r.id,
          shopName: shop?.name || "Walk-In Shop",
          building: shop?.buildingOrBlock || "Market Complex",
          price: r.finalPriceWithTax || r.basePrice,
          basePrice: r.basePrice,
          includesGst: r.includesGst,
          stockStatus: r.stockStatus,
          reportedAt: r.reportedAt,
          freshnessScore: calculateFreshnessWeight(r.reportedAt),
        };
      });

    return {
      item,
      category,
      marketZone: targetZone,
      corridor,
      recentQuotes: reports,
    };
  }

  // --- Write Operations ---

  public addReport(input: RapidReportInput): { report: PriceReport; corridor: ComputedPriceBand } {
    const item = this.store.items.find((i) => i.slug === input.itemSlug);
    if (!item) {
      throw new Error(`Item with slug '${input.itemSlug}' not found.`);
    }

    const zone = this.store.marketZones.find((z) => z.slug === input.zoneSlug) || this.store.marketZones[0];

    // Find or create shop
    let shop = this.store.shops.find(
      (s) => s.marketZoneId === zone.id && s.name.toLowerCase() === input.shopName.toLowerCase()
    );

    if (!shop) {
      shop = {
        id: `shop-${Date.now()}`,
        marketZoneId: zone.id,
        name: input.shopName,
        buildingOrBlock: `${zone.name} Plaza`,
        shopNumber: "Walk-In Entry",
        isVerified: false,
        reputationScore: 4.2,
      };
      this.store.shops.push(shop);
    }

    // Validate bounds & detect anomalies
    const validation = validatePriceBounds(input.basePrice, item.typicalMsrp);

    // Calculate final tax price
    const finalPrice = input.includesGst
      ? input.basePrice
      : Math.round(input.basePrice * (1 + item.standardGSTRate / 100));

    const newReport: PriceReport = {
      id: `rep-${Date.now()}`,
      itemId: item.id,
      shopId: shop.id,
      marketZoneId: zone.id,
      basePrice: input.basePrice,
      finalPriceWithTax: finalPrice,
      includesGst: input.includesGst,
      cashDiscountGiven: Boolean(input.cashDiscountGiven),
      cardSurchargeFee: 0,
      stockStatus: input.stockStatus,
      isSealedPack: true,
      hasTaxInvoice: input.includesGst,
      proofPhotoUrl: input.proofPhotoBase64 ? "attached_proof_slip" : undefined,
      freshnessScore: 1.0,
      corroborationScore: 0.8,
      isOutlier: validation.isOutlier,
      reportedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    this.store.priceReports.unshift(newReport);
    this.saveStore();

    const updatedCorridor = computePriceCorridor(item.id, zone.id, this.store.priceReports, item.standardGSTRate);

    return {
      report: newReport,
      corridor: updatedCorridor,
    };
  }
}

// Global Singleton
const globalForBhavrik = global as unknown as { bhavrikRepo?: BhavrikRepository };
export const db = globalForBhavrik.bhavrikRepo || new BhavrikRepository();
if (process.env.NODE_ENV !== "production") {
  globalForBhavrik.bhavrikRepo = db;
}
