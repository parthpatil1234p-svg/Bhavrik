import { OCRResult } from "@/types";

/**
 * Intelligent RegEx and heuristic parser for Indian computer market quotation slips,
 * rough estimate cash memos, and tax invoices (Nehru Place / Lamington Road style).
 */
export function parseQuotationSlipText(rawText: string): OCRResult {
  const clean = rawText.toUpperCase();
  let confidence = 0.5;

  // 1. Detect Shop Name from known tech hubs or header patterns
  const knownShops = [
    { name: "Cost to Cost Computer", regex: /(COST\s*TO\s*COST|COST2COST)/i },
    { name: "Computer Empire", regex: /(COMPUTER\s*EMPIRE|EMPIRE\s*COMP)/i },
    { name: "SMC International", regex: /(SMC\s*INT|SMC\s*INTERNATIONAL)/i },
    { name: "Prime ABGB", regex: /(PRIME\s*ABGB|ABGB)/i },
    { name: "Ankit Infotech (PC Studio)", regex: /(ANKIT\s*INFO|PC\s*STUDIO)/i },
    { name: "Golchha Inter Trade", regex: /(GOLCHHA|GOLCHA)/i },
    { name: "Cassette World", regex: /(CASSETTE\s*WORLD)/i },
  ];

  let detectedShop: string | undefined;
  for (const shop of knownShops) {
    if (shop.regex.test(clean)) {
      detectedShop = shop.name;
      confidence += 0.2;
      break;
    }
  }

  // 2. Detect Item Keywords
  const knownItems = [
    { name: "GeForce RTX 4060 8GB", regex: /(RTX\s*4060|4060\s*8GB|4060)/i },
    { name: "Ryzen 5 7600X", regex: /(RYZEN\s*5?\s*7600X?|7600X)/i },
    { name: "Crucial 16GB DDR5 4800MHz", regex: /(CRUCIAL.*16GB.*DDR5|DDR5\s*16GB|16GB\s*DDR5)/i },
    { name: "Samsung 980 Pro 1TB NVMe", regex: /(SAMSUNG\s*980|980\s*PRO|1TB\s*NVME)/i },
    { name: "Gigabyte B650M Gaming", regex: /(GIGABYTE.*B650|B650M|B650)/i },
  ];

  let detectedItem: string | undefined;
  for (const item of knownItems) {
    if (item.regex.test(clean)) {
      detectedItem = item.name;
      confidence += 0.2;
      break;
    }
  }

  // 3. Extract Amounts (Search for patterns like Rs. 27200, Total: 27,200, or raw 5-digit numbers)
  const priceMatches = rawText.match(/(?:RS\.?|INR|₹|TOTAL|NET|AMT[:\s]*)?\s*([1-9][0-9]{1,2}(?:,[0-9]{3}|[0-9]{3,5}))/gi);

  let extractedTotal: number | undefined;
  if (priceMatches && priceMatches.length > 0) {
    // Find numeric candidates between ₹500 and ₹500,000
    const numbers = priceMatches
      .map((m) => {
        const digits = m.replace(/[^0-9]/g, "");
        return parseInt(digits, 10);
      })
      .filter((n) => !isNaN(n) && n >= 500 && n <= 500000);

    if (numbers.length > 0) {
      // Typically the largest number or last summary number on an estimate slip is the grand total
      extractedTotal = Math.max(...numbers);
      confidence += 0.15;
    }
  }

  // 4. Calculate implied 18% GST if detected
  let extractedGst: number | undefined;
  if (extractedTotal) {
    extractedGst = Number(((extractedTotal * 18) / 118).toFixed(2));
  }

  return {
    detectedShop,
    detectedItem,
    extractedTotal,
    extractedGst,
    confidence: Number(Math.min(0.98, confidence).toFixed(2)),
    rawTextSnippet: rawText.slice(0, 150),
  };
}
