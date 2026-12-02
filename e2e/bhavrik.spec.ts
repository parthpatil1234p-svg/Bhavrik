import { test, expect } from "@playwright/test";

test.describe("Bhavrik End-to-End Walk-In Flows", () => {
  test("homepage loads live Nehru Place quotes, switches zones, and searches items", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    const itemsLoaded = page.waitForResponse(
      (res) => res.url().includes("/api/items?zone=nehru-place") && res.status() === 200
    );
    await page.goto("/");
    await itemsLoaded;

    await expect(
      page.getByRole("heading", { name: "Check Real Mandi Prices Before You Walk In" })
    ).toBeVisible();
    await expect(page.getByText("5 items tracked")).toBeVisible();
    await expect(page.getByText("Low Stock (1-2 Left)")).toBeVisible();
    await expect(page.getByText("Live Quotes")).toBeVisible();
    await expect(page.getByText("Card Swipe Trap")).toBeVisible();

    // Switch market zone to Lamington Road
    const zoneLoaded = page.waitForResponse(
      (res) => res.url().includes("/api/items?zone=lamington-road") && res.status() === 200
    );
    await page.getByLabel("Select Market Zone").selectOption("lamington-road");
    await zoneLoaded;

    await expect(page.getByText("Walk-In Trap Alert (Lamington Road)")).toBeVisible();
    await expect(page.getByText("₹27,258").first()).toBeVisible();

    // Search filter
    const searchFiltered = page.waitForResponse(
      (res) => res.url().includes("query=RTX") && res.status() === 200
    );
    await page.getByLabel("Search market hardware").fill("RTX");
    await searchFiltered;

    await expect(page.getByText("1 items tracked")).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("Counter Shield 3-point checklist unlocks protection", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Counter Shield" }).first().click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText("At-Counter Defense Shield")).toBeVisible();

    await dialog.getByRole("button", { name: /Confirm Official 18% GST Invoice/i }).click();
    await dialog.getByRole("button", { name: /Check Holographic Tamper-Proof Sticker/i }).click();
    await dialog.getByRole("button", { name: /Verify UPI vs Card Surcharge/i }).click();

    await expect(dialog.getByText("Counter-Protected. Verified and safe to pay.")).toBeVisible();
    await dialog.getByRole("button", { name: "Done & Ready to Buy" }).click();
    await expect(dialog).toBeHidden();
  });

  test("10-Second Field Report OCR auto-fills slip data via API", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "+ Report" }).first().click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    await dialog.getByRole("button", { name: "Parse Slip" }).click();
    const ocrResponse = page.waitForResponse(
      (res) => res.url().includes("/api/ocr") && res.status() === 200
    );
    await dialog.getByRole("button", { name: "Try sample Nehru Place slip" }).click();
    await ocrResponse;

    await expect(dialog.getByLabel("Shop / Vendor Name")).toHaveValue("Cost to Cost Computer");
    await expect(dialog.getByLabel("Price (₹)")).toHaveValue("26900");
    await dialog.getByRole("button", { name: "Close Modal" }).click();
    await expect(dialog).toBeHidden();
  });

  test("Item detail page serves SSR SEO metadata, JSON-LD Product schema, and zone quotes", async ({ page }) => {
    await page.goto("/item/geforce-rtx-4060-8gb?zone=lamington-road");

    await expect(page).toHaveTitle(/GeForce RTX 4060.*Lamington Road/i);
    await expect(page.getByText("Prime ABGB")).toBeVisible();
    await expect(page.getByText("Simlim Square, 1st Floor")).toBeVisible();

    const jsonLdScripts = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(jsonLdScripts.some((s) => s.includes('"@type":"Product"'))).toBe(true);
  });

  test("Mobile viewport (390x844) has zero horizontal overflow and usable bottom nav", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    await expect(page.getByRole("button", { name: "Submit Price Report" })).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);
  });
});
