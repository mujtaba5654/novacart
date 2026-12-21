import { expect, test, type Page } from "@playwright/test";

const PASSWORD = process.env.SEED_ADMIN_PASSWORD ?? "admin12345";

async function login(page: Page) {
  await page.goto("/login");
  await page.getByLabel("Email address").fill("order-manager@novacart.local");
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).not.toHaveURL(/\/login$/);
}

test.describe("admin coupons", () => {
  test("creates a coupon and applies it at checkout", async ({ page }) => {
    const code = `PW${Date.now().toString().slice(-6)}`;
    await login(page);
    await page.goto("/admin/coupons/new");
    await page.getByLabel("Code").fill(code);
    await page.getByLabel("Percentage (1-100)").fill("10");
    await page.getByRole("button", { name: /create coupon/i }).click();
    await expect(page).toHaveURL(/\/admin\/coupons\//);

    await page.goto("/products");
    await page.locator("article").filter({ has: page.getByRole("button", { name: /^add$/i }) }).first().getByRole("link", { name: /view details/i }).click();
    await page.getByRole("button", { name: /add to cart/i }).click();
    await page.goto("/checkout");
    await page.getByLabel("Full name").fill("Coupon Customer");
    await page.getByLabel("Email").fill(`coupon-${Date.now()}@example.com`);
    await page.getByLabel("Phone number").fill("5551234567");
    await page.getByLabel("City").fill("Lahore");
    await page.getByLabel("Address", { exact: true }).fill("123 Main Street");
    await page.getByLabel("Postal code").fill("54000");
    await page.getByLabel("Coupon code (optional)").fill(code);
    await page.getByRole("button", { name: /place order/i }).click();
    await expect(page.getByText("Order confirmed!")).toBeVisible();
    await expect(page.getByText(`Coupon ${code}`)).toBeVisible();
  });

  test("rejects an invalid coupon code at checkout", async ({ page }) => {
    await page.goto("/products");
    await page.locator("article").filter({ has: page.getByRole("button", { name: /^add$/i }) }).first().getByRole("link", { name: /view details/i }).click();
    await page.getByRole("button", { name: /add to cart/i }).click();
    await page.goto("/checkout");
    await page.getByLabel("Full name").fill("Invalid Coupon Customer");
    await page.getByLabel("Email").fill(`invalid-coupon-${Date.now()}@example.com`);
    await page.getByLabel("Phone number").fill("5551234567");
    await page.getByLabel("City").fill("Lahore");
    await page.getByLabel("Address", { exact: true }).fill("123 Main Street");
    await page.getByLabel("Postal code").fill("54000");
    await page.getByLabel("Coupon code (optional)").fill("NOPE404");
    await page.getByRole("button", { name: /place order/i }).click();
    await expect(page.getByRole("alert").filter({ hasText: /coupon/i })).toBeVisible();
  });
});
