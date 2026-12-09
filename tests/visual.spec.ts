// Screenshot tests (CLAUDE.md 5a): Home, one service page and Contact at 360, 768, 1024 and 1440, in both locales.
// First run creates the baselines: `pnpm test:update`. Later runs fail on layout regressions.
import { expect, test } from "@playwright/test";

const WIDTHS = [360, 768, 1024, 1440];
const PAGES = ["", "/services/lighting-control", "/contact"];

test.describe("visual", () => {
  test.skip(({ browserName }) => browserName !== "chromium", "baselines are Chromium-only");

  for (const locale of ["en", "ar"]) {
    for (const path of PAGES) {
      for (const width of WIDTHS) {
        test(`${locale}${path || "/"} @ ${width}`, async ({ page }) => {
          await page.setViewportSize({ width, height: 900 });
          await page.goto(`/${locale}${path}`, { waitUntil: "networkidle" });
          // Load lazy images, then return to the top.
          await page.evaluate(async () => {
            for (const img of Array.from(document.images)) img.loading = "eager";
            for (let y = 0; y < document.body.scrollHeight; y += 700) {
              window.scrollTo(0, y);
              await new Promise((r) => setTimeout(r, 50));
            }
            window.scrollTo(0, 0);
          });
          await page.waitForLoadState("networkidle");
          // Every image must be fully loaded and decoded, or a baseline can capture an empty frame.
          await page.evaluate(() =>
            Promise.all(
              Array.from(document.images).map((img) =>
                img.complete ? img.decode().catch(() => undefined) : new Promise((r) => (img.onload = img.onerror = r)),
              ),
            ),
          );
          await expect(page).toHaveScreenshot(`${locale}${path.replace(/\//g, "_") || "_home"}-${width}.png`, {
            fullPage: true,
            mask: [page.locator(".wa-fab")],
          });
        });
      }
    }
  }
});
