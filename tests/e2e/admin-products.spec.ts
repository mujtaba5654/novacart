import { expect, test, type Page } from "@playwright/test";

const PASSWORD = process.env.SEED_ADMIN_PASSWORD ?? "admin12345";

async function loginAsProductManager(page: Page) {
  await page.goto("/login");
  await page.getByLabel("Email address").fill("product-manager@novacart.local");
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

test("product manager can create, find, and update a stock-aware product", async ({ page }) => {
  const name = `QA Trail Cap ${Date.now()}`;
  await loginAsProductManager(page);
  await page.goto("/admin/products");

  await page.getByLabel("Name", { exact: true }).fill(name);
  await page.getByLabel("Description", { exact: true }).fill("A durable cap built for long trail days and changing weather.");
  await page.getByLabel("Price (USD)").fill("24.50");
  await page.locator("#product-category").selectOption({ index: 1 });
  await page.getByLabel("Image URL").fill("/images/qa-trail-cap.jpg");
  await page.getByLabel("Stock quantity").fill("12");
  await page.getByLabel("Low-stock threshold").fill("3");
  await page.getByRole("button", { name: /create product/i }).click();

  await expect(page.getByText("Product created.")).toBeVisible();
  await expect(page.getByRole("row", { name: new RegExp(name) })).toBeVisible();

  await page.getByLabel("Search products").fill(name);
  await page.getByRole("button", { name: /apply filters/i }).click();
  await expect(page.getByRole("row", { name: new RegExp(name) })).toBeVisible();
  await expect(page.getByRole("row")).toHaveCount(2);

  await page.goto(`/products?q=${encodeURIComponent(name.split(" ")[1])}`);
  await expect(page.getByText(name)).toBeVisible();

  await page.goto("/admin/products");
  await page.getByLabel("Search products").fill(name);
  await page.getByRole("button", { name: /apply filters/i }).click();
  await page.getByRole("row", { name: new RegExp(name) }).getByRole("link", { name: "Edit" }).click();
  await expect(page.getByRole("heading", { name: "Edit product" })).toBeVisible();
  await expect(page.locator('form[data-product-form="edit"]')).toHaveAttribute("data-ready", "true");
  await expect(page.getByLabel("Stock quantity")).toHaveValue("12");

  await page.getByLabel("Stock quantity").fill("2");
  await page.getByRole("button", { name: /save changes/i }).click();
  await expect(page.getByText("Product updated.")).toBeVisible();
  await expect(page.getByText(/low stock/i).first()).toBeVisible();
});

test("product list rejects invalid stock values", async ({ page }) => {
  await loginAsProductManager(page);
  await page.goto("/admin/products");
  await page.getByLabel("Name", { exact: true }).fill(`Invalid Stock ${Date.now()}`);
  await page.getByLabel("Description", { exact: true }).fill("A product submit with an intentionally invalid stock amount.");
  await page.getByLabel("Price (USD)").fill("10.00");
  await page.locator("#product-category").selectOption({ index: 1 });
  await page.getByLabel("Image URL").fill("/images/invalid.jpg");
  await page.getByLabel("Stock quantity").fill("-1");
  await page.getByRole("button", { name: /create product/i }).click();
  await expect(page.getByText(/stock.*negative/i)).toBeVisible();
});
