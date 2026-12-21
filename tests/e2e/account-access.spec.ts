import { expect, test } from "@playwright/test";

test("visitor can sign up, log out, and log back in", async ({ page }) => {
  const email = `student-${Date.now()}@example.com`;
  await page.goto("/signup");
  await page.getByLabel("Name").fill("Student User");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill("password123");
  await page.getByLabel(/confirm password/i).fill("password123");
  await page.getByRole("button", { name: /create account/i }).click();
  await expect(page.getByRole("button", { name: /log out/i })).toBeVisible({ timeout: 15_000 });
  await expect(page).toHaveURL(/\/$|\/products/);
  await page.getByRole("button", { name: /log out/i }).click();
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill("password123");
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page.getByRole("button", { name: /log out/i })).toBeVisible({ timeout: 15_000 });
});
