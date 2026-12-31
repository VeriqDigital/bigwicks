import { expect, test } from "@playwright/test";
import { writeFile } from "node:fs/promises";
import { fictionalProduct } from "../fixtures/catalog";

test.skip(!process.env.TEST_CATALOG_CONTENT_FILE || process.env.NEXT_PUBLIC_SANITY_PROJECT_ID !== "testonly",
  "Requires the isolated fictional content pass.");

const product = fictionalProduct({ name: "Recovery cake", slug: "recovery-cake", image: null, available: false });
const detail = "/products/recovery-cake";

async function content(fixture: { fail: true } | { products: unknown[] }) {
  await writeFile(process.env.TEST_CATALOG_CONTENT_FILE!, JSON.stringify(fixture));
}

test("Try again requests fresh product data after a second failure and after recovery", async ({ page }) => {
  await content({ fail: true });
  await page.goto(detail);
  const retry = page.getByRole("button", { name: "Try again" });

  async function expectUnavailable() {
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Product details are temporarily unavailable.");
    await expect(retry).toBeVisible();
    await expect(retry).toBeEnabled();
    expect(await page.content()).not.toContain("FICTIONAL_PROVIDER_SECRET");
  }

  async function tryAgain() {
    const response = page.waitForResponse(r => new URL(r.url()).pathname === detail);
    await retry.click();
    await response;
  }

  await expectUnavailable();
  await tryAgain();
  await expectUnavailable();
  await content({ products: [product] });
  await tryAgain();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(product.name);
  await expect(retry).toHaveCount(0);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`${detail}$`));
  expect(await page.content()).not.toContain("FICTIONAL_PROVIDER_SECRET");
});

test("the sitemap fails during an outage and recovers the complete public URL set", async ({ request }) => {
  const products = Array.from({ length: 302 }, (_, index) => ({
    ...product, _id: `fictional-${index}`, slug: `cake-${index}`,
    catalogKey: `a1000000-0000-4000-8000-${String(index).padStart(12, "0")}`,
  }));
  const fixed = ["/", "/contact", "/fireworks-near-new-buffalo-mi", "/wholesale", "/products"];
  const expected = [...fixed, ...products.map(p => `/products/${p.slug}`)].sort();
  async function paths() {
    const response = await request.get("/sitemap.xml");
    expect(response.status()).toBe(200);
    const xml = await response.text();
    return [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => new URL(match[1]).pathname).sort();
  }
  await content({ products });
  expect(await paths()).toEqual(expected);
  await content({ fail: true });
  const failure = await request.get("/sitemap.xml");
  expect(failure.status()).toBeGreaterThanOrEqual(500);
  expect(await failure.text()).not.toMatch(/<loc>|FICTIONAL_PROVIDER_SECRET/);
  await content({ products: [] });
  expect(await paths()).toEqual(fixed.sort());
  await content({ products });
  expect(await paths()).toEqual(expected);
});

test("keyboard focus is painted on product cards at phone, tablet and desktop widths", async ({ page }) => {
  await content({ products: [product] });
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/products");
    const link = page.getByRole("link", { name: /Recovery cake/ });
    await link.evaluate(el => el.scrollIntoView({ block: "center" }));
    await page.getByRole("button", { name: "Apply filters" }).focus();
    const before = await link.screenshot();
    const image = link.locator(".product-image");
    const imageBefore = await image.screenshot();
    await page.keyboard.press("Tab");
    await expect(link).toBeFocused();
    expect(await link.evaluate(el => el.matches(":focus-visible"))).toBe(true);
    const focused = await link.screenshot();
    expect(focused.equals(before), `Card pixels must change on keyboard focus at ${width}px`).toBe(false);
    expect((await image.screenshot()).equals(imageBefore), `The image edge must show focus at ${width}px`).toBe(false);
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(new RegExp(`${detail}$`));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(product.name);
  }
});
