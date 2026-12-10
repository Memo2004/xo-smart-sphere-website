// Whole-site check (CLAUDE.md 5a + 15): every route in both locales, at phone/tablet/laptop widths.
// Each page: 200, one h1, no horizontal scroll down to 320px, no console or page errors, every image loads,
// WhatsApp button present. Plus: every internal link resolves, intro behaviour, FAQ accordion.
import { expect, test, type Page } from "@playwright/test";
import { serviceSlugs } from "../src/data/services";

const ROUTES = ["", "/about", "/services", ...serviceSlugs.map((s) => `/services/${s}`), "/contact", "/privacy"];
const LOCALES = ["en", "ar"] as const;
const WIDTHS = [320, 360, 768, 1024, 1440];

test.describe("every page", () => {
  test.skip(({ browserName }) => browserName !== "chromium", "runs once, in Chromium");

  for (const locale of LOCALES) {
    for (const route of ROUTES) {
      test(`${locale}${route || "/"}`, async ({ page }) => {
        const problems: string[] = [];
        page.on("console", (m) => {
          if (m.type() === "error") problems.push(`console: ${m.text()}`);
        });
        page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));

        await page.setViewportSize({ width: 1440, height: 900 });
        const res = await page.goto(`/${locale}${route}`, { waitUntil: "networkidle" });
        expect(res?.status()).toBe(200);
        await expect(page.locator("h1")).toHaveCount(1);
        await expect(page.locator("html")).toHaveAttribute("dir", locale === "ar" ? "rtl" : "ltr");
        await expect(page.locator(".wa-fab")).toHaveAttribute("href", /^https:\/\/wa\.me\/201021260910\?text=/);

        // Every image actually loads (forces lazy images to load first).
        const broken = await page.evaluate(async () => {
          const imgs = Array.from(document.images);
          for (const img of imgs) img.loading = "eager";
          await Promise.all(
            imgs.map((img) =>
              img.complete
                ? Promise.resolve()
                : new Promise((r) => {
                    img.addEventListener("load", r, { once: true });
                    img.addEventListener("error", r, { once: true });
                  }),
            ),
          );
          return imgs.filter((img) => img.naturalWidth === 0).map((img) => img.currentSrc || img.src);
        });
        expect(broken, "broken images").toEqual([]);

        // No horizontal scroll at any width.
        for (const width of WIDTHS) {
          await page.setViewportSize({ width, height: 800 });
          await page.waitForTimeout(50);
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
          expect(overflow, `horizontal scroll at ${width}px`).toBeLessThanOrEqual(0);
        }

        expect(problems, "console / page errors").toEqual([]);
      });
    }
  }
});

test("every internal link on the site works", async ({ page, request, browserName }) => {
  test.skip(browserName !== "chromium", "runs once");
  test.setTimeout(120_000);
  const links = new Set<string>();
  for (const locale of LOCALES) {
    for (const route of ROUTES) {
      await page.goto(`/${locale}${route}`);
      const hrefs = await page.$$eval("a[href]", (as) => as.map((a) => a.getAttribute("href") ?? ""));
      for (const href of hrefs) if (href.startsWith("/")) links.add(href.split("#")[0]!);
    }
  }
  const failed: string[] = [];
  for (const href of links) {
    const res = await request.get(href);
    if (res.status() !== 200) failed.push(`${href} → ${res.status()}`);
  }
  expect(links.size).toBeGreaterThan(20);
  expect(failed).toEqual([]);
});

async function introState(page: Page) {
  return page.evaluate(() => document.documentElement.getAttribute("data-intro"));
}

test.describe("intro", () => {
  test.use({ reducedMotion: "no-preference" });
  test.skip(({ browserName }) => browserName !== "chromium", "runs once");

  test("plays once per session and reveals the page", async ({ page }) => {
    await page.goto("/en");
    expect(await introState(page)).toBe("play");
    await expect(page.getByRole("button", { name: "Skip intro" })).toBeVisible();
    // The page content is already in the HTML underneath.
    await expect(page.locator("h1")).toHaveCount(1);
    await expect.poll(() => introState(page), { timeout: 8000 }).toBe("done");
    await expect(page.getByRole("button", { name: "Skip intro" })).toBeHidden();

    await page.goto("/en/about");
    expect(await introState(page)).toBe("skip");
  });

  test("can be skipped", async ({ page }) => {
    await page.goto("/ar");
    const skip = page.getByRole("button", { name: "تخطَّ المقدمة" });
    await expect(skip).toBeVisible();
    await skip.click();
    await expect(skip).toBeHidden();
    expect(await introState(page)).toBe("done");
  });

  test("never shows with reduced motion", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto(new URL("/en", test.info().project.use.baseURL).toString());
    expect(await introState(page)).toBe("skip");
    await ctx.close();
  });
});

test("FAQ answers open and close", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "runs once");
  await page.goto("/en");
  const first = page.locator("details.faq-item").first();
  await expect(first).not.toHaveAttribute("open");
  await first.locator("summary").click();
  await expect(first).toHaveAttribute("open");
  await first.locator("summary").click();
  await expect(first).not.toHaveAttribute("open");
});

test.describe("phone menu", () => {
  test.skip(({ browserName }) => browserName !== "chromium", "runs once");
  for (const [w, h, locale] of [[360, 800, "en"], [393, 852, "ar"], [667, 375, "ar"], [820, 1180, "en"]] as const) {
    test(`fills the screen and shows every link at ${w}x${h} (${locale})`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await page.goto(`/${locale}`);
      await page.locator("header button[aria-expanded]").click();
      const menu = page.getByRole("dialog");
      await expect(menu).toBeVisible();
      const box = await menu.boundingBox();
      expect(box?.width).toBe(w);
      expect(box?.height).toBe(h);
      const links = menu.locator("nav a");
      await expect(links).toHaveCount(4);
      for (const link of await links.all()) {
        await link.scrollIntoViewIfNeeded();
        await expect(link).toBeInViewport();
      }
      await page.keyboard.press("Escape");
      await expect(menu).toBeHidden();
    });
  }
});
