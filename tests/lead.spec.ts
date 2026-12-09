import { expect, test } from "@playwright/test";

test.describe("POST /lead", () => {
  test("GET /lead is not a page (405) and is not redirected to a locale", async ({ request }) => {
    const res = await request.get("/lead", { maxRedirects: 0 });
    expect(res.status()).toBe(405);
  });

  test("rejects invalid input", async ({ request }) => {
    const res = await request.post("/lead", {
      data: { name: "A", phone: "123", meta: { locale: "en" } },
      headers: { "x-forwarded-for": "10.0.0.1" },
    });
    expect(res.status()).toBe(400);
  });

  test("honeypot: pretends success and drops the lead", async ({ request }) => {
    const res = await request.post("/lead", {
      data: { name: "Bot", phone: "01012345678", company: "Spam Inc", meta: { locale: "en" } },
      headers: { "x-forwarded-for": "10.0.0.2" },
    });
    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
  });

  test("rate limits after 5 requests per IP", async ({ request }) => {
    const statuses: number[] = [];
    for (let i = 0; i < 7; i++) {
      const res = await request.post("/lead", {
        data: { name: "Test Person", phone: "+20 101 234 5678", meta: { locale: "en" } },
        headers: { "x-forwarded-for": "10.0.0.3" },
      });
      statuses.push(res.status());
    }
    // Without GOOGLE_SCRIPT_URL configured the first five return 503; the rest are rate limited.
    expect(statuses.slice(5)).toEqual([429, 429]);
  });
});

test.describe("lead form", () => {
  test("shows field errors and keeps input", async ({ page }) => {
    await page.goto("/en/contact");
    await page.getByLabel("Name").fill("Mohamed");
    await page.getByLabel("Phone number").fill("12345");
    await page.getByRole("button", { name: "Send request" }).click();
    await expect(page.getByText("Enter an Egyptian mobile number, for example 01012345678.")).toBeVisible();
    await expect(page.getByLabel("Phone number")).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByLabel("Phone number")).toBeFocused();
    await expect(page.getByLabel("Name")).toHaveValue("Mohamed");
  });

  test("pre-fills the service from ?service= and can remove it", async ({ page }) => {
    await page.goto("/en/contact?service=smart-lock");
    await expect(page.getByText("About: Smart Lock")).toBeVisible();
    await page.getByRole("button", { name: "Remove Smart Lock from this request" }).click();
    await expect(page.getByText("About: Smart Lock")).toBeHidden();
  });

  test("success state offers WhatsApp hand-off with the details", async ({ page }) => {
    await page.route("**/lead", (route) => route.fulfill({ status: 200, json: { ok: true } }));
    await page.goto("/ar/contact?service=ac-control");
    await page.getByLabel("الاسم").fill("محمد");
    await page.getByLabel("رقم الهاتف").fill("01012345678");
    await page.getByLabel(/نوع الوحدة/).fill("فيلا");
    await page.getByRole("button", { name: "أرسل الطلب" }).click();
    await expect(page.getByRole("heading", { name: "تم إرسال طلب الاستشارة." })).toBeFocused();
    const wa = page.getByRole("link", { name: "تابع عبر واتساب" });
    const href = decodeURIComponent((await wa.getAttribute("href")) ?? "");
    expect(href).toContain("wa.me/201021260910");
    expect(href).toContain("محمد");
    expect(href).toContain("فيلا");
    expect(href).toContain("التحكم في التكييف");
  });

  test("failure state keeps input and offers WhatsApp and call", async ({ page }) => {
    await page.route("**/lead", (route) => route.fulfill({ status: 502, json: { ok: false } }));
    await page.goto("/en/contact");
    await page.getByLabel("Name").fill("Mohamed");
    await page.getByLabel("Phone number").fill("01012345678");
    await page.getByRole("button", { name: "Send request" }).click();
    // (Next.js also renders a hidden route announcer with role="alert", so filter by text.)
    const alert = page.getByRole("alert").filter({ hasText: "We couldn’t send your request." });
    await expect(alert).toBeVisible();
    await expect(page.getByLabel("Name")).toHaveValue("Mohamed");
    await expect(alert.getByRole("link", { name: /WhatsApp/ })).toBeVisible();
    await expect(alert.getByRole("link", { name: /\+20 102 126 0910/ })).toBeVisible();
  });
});
