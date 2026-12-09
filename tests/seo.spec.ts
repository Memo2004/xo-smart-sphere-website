import { expect, test } from "@playwright/test";

test("robots.txt allows crawlers, blocks /lead, links the sitemap", async ({ request }) => {
  const body = await (await request.get("/robots.txt")).text();
  expect(body).toContain("Disallow: /lead");
  expect(body).toContain("GPTBot");
  expect(body).toContain("ClaudeBot");
  expect(body).toMatch(/Sitemap: https?:\/\/.+\/sitemap\.xml/);
});

test("sitemap lists every route in both locales with alternates", async ({ request }) => {
  const body = await (await request.get("/sitemap.xml")).text();
  expect((body.match(/<url>/g) ?? []).length).toBe(26); // 13 routes × 2 locales
  expect(body).toContain("/ar/services/smart-lock");
  expect(body).toContain('hreflang="x-default"');
  expect(body).not.toContain("/lead");
});

test("llms.txt is served", async ({ request }) => {
  const res = await request.get("/llms.txt");
  expect(res.status()).toBe(200);
  const body = await res.text();
  expect(body).toContain("# XO Smart Sphere");
  expect(body).toContain("/en/services/lighting-control");
  expect(body).toContain("العربية");
});

test("pages have canonical, hreflang and valid JSON-LD", async ({ page }) => {
  await page.goto("/en/services/smart-lock");
  await expect(page).toHaveTitle("Smart Lock Installation in Egypt | XO Smart Sphere");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/en\/services\/smart-lock$/);
  await expect(page.locator('link[rel="alternate"][hreflang="ar"]')).toHaveAttribute("href", /\/ar\/services\/smart-lock$/);
  await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1);

  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  const types = blocks.flatMap((b) => {
    const data = JSON.parse(b);
    return (Array.isArray(data) ? data : [data]).map((d) => [d["@type"]].flat().join(","));
  });
  expect(types).toEqual(expect.arrayContaining(["Organization,HomeAndConstructionBusiness", "Service", "BreadcrumbList", "FAQPage"]));
  const description = await page.locator('meta[name="description"]').getAttribute("content");
  expect(description!.length).toBeLessThanOrEqual(155);
});

test("page content is in the raw HTML (no JS needed)", async ({ request }) => {
  const html = await (await request.get("/en")).text();
  expect(html).toContain("Smart living, designed around you.");
  expect(html).toContain("What we install");
});

test("/ redirects to a locale, Arabic browsers go to /ar", async ({ request }) => {
  const en = await request.get("/", { maxRedirects: 0, headers: { "accept-language": "en-US,en;q=0.9" } });
  expect(en.headers()["location"]).toMatch(/\/en$/);
  const ar = await request.get("/", { maxRedirects: 0, headers: { "accept-language": "ar-EG,ar;q=0.9" } });
  expect(ar.headers()["location"]).toMatch(/\/ar$/);
});
