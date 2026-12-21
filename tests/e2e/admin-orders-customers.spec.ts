import { expect, test, type Page } from "@playwright/test";

const PASSWORD = process.env.SEED_ADMIN_PASSWORD ?? "admin12345";

async function login(page: Page, email: string) {
  await page.goto("/login");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).not.toHaveURL(/\/login$/);
}

async function placeOrder(page: Page, email: string) {
  await page.goto("/products");
  await page.locator("article").filter({ has: page.getByRole("button", { name: /^add$/i }) }).first().getByRole("link", { name: /view details/i }).click();
  await page.getByRole("button", { name: /add to cart/i }).click();
  await page.goto("/checkout");
  await page.getByLabel("Full name").fill("Order History Customer");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Phone number").fill("5551234567");
  await page.getByLabel("City").fill("Lahore");
  await page.getByLabel("Address", { exact: true }).fill("123 Main Street");
  await page.getByLabel("Postal code").fill("54000");
  await page.getByRole("button", { name: /place order/i }).click();
  await expect(page.getByText("Order confirmed!")).toBeVisible();
  return (await page.getByText(/NC-/).first().textContent())?.trim() ?? "";
}

test.describe("admin orders and customer history", () => {
  test("updates order status and records history", async ({ page }) => {
    const email = `order-history-${Date.now()}@example.com`;
    const reference = await placeOrder(page, email);
    expect(reference).toContain("NC-");

    await login(page, "order-manager@novacart.local");
    await page.goto("/admin/orders");
    await page.getByLabel("Search orders").fill(reference);
    await page.getByRole("button", { name: /apply filters/i }).click();
    await page.getByRole("link", { name: reference }).click();

    await expect(page.getByRole("heading", { name: reference })).toBeVisible();
    await expect(page.getByText("Customer & delivery")).toBeVisible();
    await page.getByRole("button", { name: /update status/i }).click();
    await expect(page.getByText(/status updated/i)).toBeVisible();
    await expect(page.getByText(/PENDING\s*\u2192\s*CONFIRMED/)).toBeVisible();
  });

  test("shows customer search results and order history", async ({ page }) => {
    // Customer management lists registered accounts only (data-model.md: guest
    // orders appear in order management, not as customer accounts), so register first.
    const email = `customer-history-${Date.now()}@example.com`;
    await page.goto("/signup");
    await page.getByLabel("Name").fill("Order History Customer");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password", { exact: true }).fill("password123");
    await page.getByLabel(/confirm password/i).fill("password123");
    await page.getByRole("button", { name: /create account/i }).click();
    await expect(page.getByRole("button", { name: /log out/i })).toBeVisible({ timeout: 15_000 });
    await placeOrder(page, email);
    await page.getByRole("button", { name: /log out/i }).click();
    await expect(page.getByRole("link", { name: /sign in/i })).toBeVisible();

    await login(page, "order-manager@novacart.local");
    await page.goto("/admin/customers");
    await page.getByLabel("Search customers").fill(email);
    await page.getByRole("button", { name: /apply filters/i }).click();
    await page.locator("tbody tr").filter({ hasText: email }).getByRole("link", { name: "View" }).click();
    await expect(page.getByRole("heading", { name: "Order History Customer" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Order history", exact: true })).toBeVisible();
    await expect(page.locator("tbody tr").first()).toBeVisible();
  });
});
