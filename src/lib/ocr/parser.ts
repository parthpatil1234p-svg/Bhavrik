import { OCRResult } from "@/types";

const KNOWN_SHOPS = [
  { name: "Cost to Cost Computer", regex: /(COST\s*TO\s*COST|COST2COST)/i },
  { name: "Computer Empire", regex: /(COMPUTER\s*EMPIRE|EMPIRE\s*COMP)/i },
  { name: "SMC International", regex: /(SMC\s*INT|SMC\s*INTERNATIONAL)/i },
  { name: "Prime ABGB", regex: /(PRIME\s*ABGB|ABGB)/i },
  { name: "Ankit Infotech (PC Studio)", regex: /(ANKIT\s*INFO|PC\s*STUDIO)/i },
  { name: "Golchha Inter Trade", regex: /(GOLCHHA|GOLCHA)/i },
  { name: "Cassette World", regex: /(CASSETTE\s*WORLD)/i },
];

const KNOWN_ITEMS = [
  { name: "GeForce RTX 4060 8GB", slug: "geforce-rtx-4060-8gb", regex: /(RTX\s*4060|4060\s*8GB|GEFORCE\s*4060)/i },
  { name: "Ryzen 5 7600X", slug: "amd-ryzen-5-7600x", regex: /(RYZEN\s*5?\s*7600X?|7600X)/i },
  { name: "Crucial 16GB DDR5 4800MHz", slug: "crucial-16gb-ddr5-4800mhz", regex: /(CRUCIAL.*16GB.*DDR5|DDR5\s*16GB|16GB\s*DDR5)/i },
  { name: "Samsung 980 Pro 1TB NVMe", slug: "samsung-980-pro-1tb-nvme", regex: /(SAMSUNG\s*980|980\s*PRO|1TB\s*NVME)/i },
  { name: "Gigabyte B650M Gaming", slug: "gigabyte-b650m-gaming-wifi", regex: /(GIGABYTE.*B650|B650M)/i },
];

/**
 * Heuristic parser for Indian computer market quotation slips,
 * rough estimate cash memos, and tax invoices (Nehru Place / Lamington Road style).
 * Prioritizes explicit currency/total labels so model numbers (e.g. 4060, 4800MHz) are ignored.
 */
export function parseQuotationSlipText(rawText: string): OCRResult {
  const clean = rawText.toUpperCase();
  let confidence = 0.5;

  let detectedShop: string | undefined;
  for (const shop of KNOWN_SHOPS) {
    if (shop.regex.test(clean)) {
      detectedShop = shop.name;
      confidence += 0.2;
      break;
    }
  }

  let detectedItem: string | undefined;
  let detectedItemSlug: string | undefined;
  for (const item of KNOWN_ITEMS) {
    if (item.regex.test(clean)) {
      detectedItem = item.name;
      detectedItemSlug = item.slug;
      confidence += 0.2;
      break;
    }
  }

  // Prefer numbers preceded by TOTAL / GRAND / NET / RS. / INR / ₹ / AMOUNT / RATE
  const labeledMatches = [
    ...rawText.matchAll(
      /(?:GRAND\s*TOTAL|TOTAL\s*AMOUNT|TOTAL|NET\s*AMT|NET|AMOUNT|AMT|RATE|RS\.?|INR|₹)\s*[:=\-]?\s*([1-9][0-9]{0,2}(?:,[0-9]{2,3})+|[1-9][0-9]{2,5})(?:\.[0-9]{1,2})?/gi
    ),
  ];

  const extractValidPrices = (candidates: string[]): number[] =>
    candidates
      .map((digits) => parseInt(digits.replace(/[^0-9]/g, ""), 10))
      .filter((n) => Number.isFinite(n) && n >= 500 && n <= 500000);

  let numbers = extractValidPrices(labeledMatches.map((m) => m[1]));

  if (numbers.length === 0) {
    // Fallback: exclude model numbers & hardware spec tokens like 4060, 7600X, 4800MHz, 980
    const sanitized = rawText
      .replace(/\b(?:RTX|GTX|RX|RYZEN|B650M?|980)\s*[0-9]{3,4}X?\b/gi, " ")
      .replace(/\b[0-9]{3,5}\s*(?:MHZ|GB|TB|W)\b/gi, " ");
    const bareMatches = [...sanitized.matchAll(/\b([1-9][0-9]{0,2}(?:,[0-9]{2,3})+|[1-9][0-9]{2,5})\b/g)];
    numbers = extractValidPrices(bareMatches.map((m) => m[1]));
  }

  let extractedTotal: number | undefined;
  if (numbers.length > 0) {
    extractedTotal = Math.max(...numbers);
    confidence += 0.15;
  }

  const extractedGst = extractedTotal
    ? Number(((extractedTotal * 18) / 118).toFixed(2))
    : undefined;

  return {
    detectedShop,
    detectedItem,
    detectedItemSlug,
    extractedTotal,
    extractedGst,
    confidence: Number(Math.min(0.98, confidence).toFixed(2)),
    rawTextSnippet: rawText.slice(0, 150),
  };
}
