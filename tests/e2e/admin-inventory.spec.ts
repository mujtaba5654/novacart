import { expect, test, type Page } from "@playwright/test";

const PASSWORD = process.env.SEED_ADMIN_PASSWORD ?? "admin12345";

async function login(page: Page) {
  await page.goto("/login");
  await page.getByLabel("Email address").fill("inventory-manager@novacart.local");
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).not.toHaveURL(/\/login$/);
}

test.describe("admin inventory control", () => {
  test("adjusts stock, flags low stock, and records history", async ({ page }) => {
    await login(page);
    await page.goto("/admin/inventory");
    await expect(page.getByRole("heading", { name: "Inventory management", exact: true })).toBeVisible();
    const row = page.locator("tbody tr").first();
    const productName = (await row.locator("td").first().locator("p").textContent())?.trim() ?? "";
    await row.getByRole("link", { name: "View history" }).click();

    const reason = `Playwright stock adjustment ${Date.now()}`;
    await page.getByRole("button", { name: "Set quantity" }).click();
    await page.getByLabel("New quantity").fill("1");
    await page.getByLabel("Reason (optional)").fill(reason);
    await page.getByRole("button", { name: /save adjustment/i }).click();
    await expect(page.getByRole("status")).toContainText("Stock updated to 1");
    await expect(page.getByRole("cell", { name: reason })).toBeVisible();

    await page.goto("/admin/inventory?lowStockOnly=true");
    await expect(page.getByText(productName, { exact: true })).toBeVisible();
  });

  test("rejects negative stock values", async ({ page }) => {
    await login(page);
    await page.goto("/admin/inventory");
    await page.locator("tbody tr").first().getByRole("link", { name: "View history" }).click();
    await page.getByRole("button", { name: "Adjust by" }).click();
    await page.getByLabel("Change amount").fill("-9999");
    await page.getByRole("button", { name: /save adjustment/i }).click();
    await expect(page.getByRole("alert").filter({ hasText: /negative/i })).toBeVisible();
  });
});
