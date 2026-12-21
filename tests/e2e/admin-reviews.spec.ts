import { expect, test, type Page } from "@playwright/test";

const PASSWORD = process.env.SEED_ADMIN_PASSWORD ?? "admin12345";

async function login(page: Page, email: string) {
  await page.goto("/login");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).not.toHaveURL(/\/login$/);
}

test.describe("product review moderation", () => {
  test("submits a pending review, approves it, and shows it publicly", async ({ page }) => {
    const reviewer = `Reviewer ${Date.now().toString().slice(-5)}`;
    await page.goto("/products");
    await page.getByRole("link", { name: /view details/i }).first().click();
    await page.waitForURL(/\/products\/[^/?]+$/);
    const productUrl = page.url();
    await page.getByLabel("Your name").fill(reviewer);
    await page.getByLabel("Comment").fill("This product works well and arrived on time.");
    await page.getByRole("button", { name: /submit review/i }).click();
    await expect(page.getByRole("status")).toContainText("pending moderation");
    await expect(page.getByText(reviewer)).toHaveCount(0);

    await login(page, "product-manager@novacart.local");
    await page.goto("/admin/reviews?status=PENDING");
    const row = page.locator("tbody tr").filter({ hasText: reviewer }).first();
    await expect(row).toBeVisible();
    await row.getByRole("button", { name: /approve/i }).click();
    await expect(page.locator("tbody tr").filter({ hasText: reviewer })).toHaveCount(0);

    await page.goto(productUrl);
    await expect(page.getByText(reviewer)).toBeVisible();
  });
});
