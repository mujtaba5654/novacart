import { expect, test } from "@playwright/test";

test("shopper can browse products and place an order", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: /shop/i }).first()).toBeVisible();
  await page.getByRole("link", { name: /shop/i }).first().click();
  await expect(page.getByRole("heading", { name: "Browse products" })).toBeVisible();
  await page.getByRole("link", { name: /Aurora Wireless Headphones/i }).first().click();
  await expect(page.getByRole("heading", { name: /Aurora Wireless Headphones/i })).toBeVisible();
  await page.getByRole("button", { name: /add to cart/i }).click();
  await page.goto("/cart");
  await expect(page.getByText("Aurora Wireless Headphones", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: /checkout/i }).click();
  await page.getByLabel("Full name").fill("Test Shopper");
  await page.getByLabel("Email").fill("shopper@example.com");
  await page.getByLabel("Phone number").fill("5551234567");
  await page.getByLabel("Address", { exact: true }).fill("1 Main Street");
  await page.getByLabel("City").fill("Demo City");
  await page.getByLabel("Postal code").fill("12345");
  await page.getByRole("button", { name: /place order/i }).click();
  await expect(page.getByText(/order confirmed/i)).toBeVisible();
});
