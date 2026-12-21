import { expect, test, type Page } from "@playwright/test";

const PASSWORD = process.env.SEED_ADMIN_PASSWORD ?? "admin12345";

async function login(page: Page, email: string, password = PASSWORD) {
  await page.goto("/login");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).not.toHaveURL(/\/login$/);
}

test.describe("admin role-based access", () => {
  test("signed-out visitors cannot open admin pages or APIs", async ({ page }) => {
    await page.goto("/admin/products");
    await expect(page).toHaveURL(/\/login$/);

    const response = await page.request.get("/api/admin/products");
    expect(response.status()).toBe(401);
  });

  test("customers cannot open admin pages or APIs", async ({ page }) => {
    const email = `rbac-customer-${Date.now()}@example.com`;
    await page.goto("/signup");
    await page.getByLabel("Full name").fill("RBAC Customer");
    await page.getByLabel("Email address").fill(email);
    await page.getByLabel("Password", { exact: true }).fill("password123");
    await page.getByLabel("Confirm password").fill("password123");
    await page.getByRole("button", { name: /create account/i }).click();
    await expect(page).not.toHaveURL(/\/signup$/);

    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/access-denied\?reason=FORBIDDEN$/);
    expect((await page.request.get("/api/admin/dashboard")).status()).toBe(403);
  });

  test("product managers can manage products but not orders", async ({ page }) => {
    await login(page, "product-manager@novacart.local");
    await expect(page).toHaveURL(/\/admin$/);
    const adminNav = page.locator('nav[aria-label="Admin navigation"]');
    await expect(adminNav.getByRole("link", { name: "Products", exact: true })).toBeVisible();
    await expect(adminNav.getByRole("link", { name: "Orders", exact: true })).toHaveCount(0);

    await page.goto("/admin/products");
    await expect(page.getByRole("heading", { name: "Products", exact: true })).toBeVisible();
    expect((await page.request.get("/api/admin/orders")).status()).toBe(403);
    expect((await page.request.get("/api/admin/staff")).status()).toBe(403);
  });

  test("order managers can manage orders but not products", async ({ page }) => {
    await login(page, "order-manager@novacart.local");
    const adminNav = page.locator('nav[aria-label="Admin navigation"]');
    await expect(adminNav.getByRole("link", { name: "Orders", exact: true })).toBeVisible();
    await expect(adminNav.getByRole("link", { name: "Products", exact: true })).toHaveCount(0);

    await page.goto("/admin/orders");
    await expect(page.getByRole("heading", { name: /orders/i })).toBeVisible();
    expect((await page.request.get("/api/admin/products")).status()).toBe(403);
  });

  test("inventory managers can access inventory only", async ({ page }) => {
    await login(page, "inventory-manager@novacart.local");
    const adminNav = page.locator('nav[aria-label="Admin navigation"]');
    await expect(adminNav.getByRole("link", { name: "Inventory", exact: true })).toBeVisible();
    await expect(adminNav.getByRole("link", { name: "Coupons", exact: true })).toHaveCount(0);

    await page.goto("/admin/inventory");
    await expect(page.getByRole("heading", { name: "Inventory management", exact: true })).toBeVisible();
    expect((await page.request.get("/api/admin/coupons")).status()).toBe(403);
  });

  test("super admin can open staff management", async ({ page }) => {
    await login(page, "admin@novacart.local");
    await page.goto("/admin/staff");
    await expect(page.getByRole("heading", { name: /staff/i })).toBeVisible();
    expect((await page.request.get("/api/admin/staff")).status()).toBe(200);
  });
});
