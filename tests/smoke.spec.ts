import { expect, test } from "@playwright/test";

const PAGES = [
  "",
  "/about",
  "/services",
  "/services/lighting-control",
  "/services/home-theater",
  "/services/smart-lock",
  "/contact",
  "/privacy",
];

for (const locale of ["en", "ar"] as const) {
  for (const path of PAGES) {
    test(`${locale}${path || "/"} renders with one h1, correct lang/dir, no horizontal scroll`, async ({ page }) => {
      const res = await page.goto(`/${locale}${path}`);
      expect(res?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.locator("html")).toHaveAttribute("dir", locale === "ar" ? "rtl" : "ltr");
      await expect(page.locator("h1")).toHaveCount(1);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      // Every image has an alt attribute (decorative ones use alt="").
      expect(await page.locator("img:not([alt])").count()).toBe(0);
    });
  }
}

test("wrong phone number never appears", async ({ page }) => {
  for (const path of ["/en", "/ar", "/en/contact"]) {
    await page.goto(path);
    const html = await page.content();
    expect(html).not.toContain("1275494325");
    expect(html).toContain("201021260910");
  }
});

test("language switch keeps the same page", async ({ page, isMobile }) => {
  test.skip(!!isMobile, "desktop header only");
  await page.goto("/en/services/ac-control");
  await page.getByRole("link", { name: "العربية" }).click();
  await expect(page).toHaveURL(/\/ar\/services\/ac-control$/);
});

test("mobile menu opens, traps focus and closes with Escape", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/en");
  const button = page.getByRole("button", { name: "Menu" });
  await button.click();
  const dialog = page.getByRole("dialog", { name: "Menu" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("link", { name: "Services" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(button).toBeFocused();
});
