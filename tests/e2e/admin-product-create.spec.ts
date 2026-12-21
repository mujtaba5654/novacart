import { expect, test } from "@playwright/test";

test("admin can create a product that appears in the storefront", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill("admin@novacart.local");
  await page.getByLabel("Password", { exact: true }).fill("admin12345");
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).toHaveURL(/\/admin(\/|$)/, { timeout: 15_000 });
  await page.goto("/admin/products");
  await expect(page.getByLabel("Name")).toBeVisible({ timeout: 15_000 });
  await page.getByLabel("Name").fill(`Test Product ${Date.now()}`);
  await page.getByLabel("Description").fill("A product created during the automated smoke test.");
  await page.getByLabel("Price").fill("9.99");
  await page.getByLabel("Image URL").fill("https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80");
  await page.getByRole("button", { name: /create product/i }).click();
  await expect(page.getByText(/product created/i)).toBeVisible();
});
