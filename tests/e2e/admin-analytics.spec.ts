import { expect, test, type Page } from "@playwright/test";

async function login(page: Page) {
  await page.goto("/login");
  await page.getByLabel("Email address").fill("admin@novacart.local");
  await page.getByLabel("Password").fill(process.env.SEED_ADMIN_PASSWORD ?? "admin12345");
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).not.toHaveURL(/\/login$/);
}

test.describe("admin sales analytics", () => {
  test("applies a date range and shows an empty state", async ({ page }) => {
    await login(page);
    await page.goto("/admin/analytics");
    // Wait for client hydration so filled values are not reset (slow in `next dev`).
    await page.waitForLoadState("networkidle");
    await expect(page.getByRole("heading", { name: "Sales analytics" })).toBeVisible();

    await page.getByLabel("From").fill("2000-01-01");
    await page.getByLabel("To").fill("2000-01-31");
    await page.getByRole("button", { name: /apply range/i }).click();
    await expect(page).toHaveURL(/from=2000-01-01/);
    await expect(page.getByText("No sales in this period.")).toBeVisible();
    await expect(page.getByText("No product sales in this period.")).toBeVisible();
  });

  test("rejects an invalid range client-side", async ({ page }) => {
    await login(page);
    await page.goto("/admin/analytics");
    // Wait for client hydration so filled values are not reset (slow in `next dev`).
    await page.waitForLoadState("networkidle");
    await page.getByLabel("From").fill("2026-12-31");
    await page.getByLabel("To").fill("2026-12-01");
    await page.getByRole("button", { name: /apply range/i }).click();
    await expect(page.getByRole("alert").filter({ hasText: /on or after/i })).toBeVisible();
  });
});
