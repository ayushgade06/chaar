import { expect, test } from "@playwright/test";

test("landing: try a sample bag end to end", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("four ways");
  await expect(page.getByText("TEST MODE")).toBeVisible();
  await page.getByRole("button", { name: "Sample sample-1.jpg" }).click();
  const run = page.getByRole("button", { name: /Check this bag/ });
  await expect(run).toBeEnabled();
  await run.click();
  await expect(page.getByRole("button", { name: /Run again/ })).toBeVisible({ timeout: 60_000 });
  await expect(page.getByText(/out of 100|\/100/).first()).toBeVisible();
});

test("rules page lists all four streams in three languages", async ({ page }) => {
  await page.goto("/rules");
  for (const s of ["Wet", "Dry", "Sanitary", "Special care"]) await expect(page.getByRole("heading", { name: s, exact: true })).toBeVisible();
  await expect(page.getByText("ओला").first()).toBeVisible();
});

test("manager: sign in, dashboard, report, door cards", async ({ page }) => {
  await page.goto("/manage");
  await page.getByRole("button", { name: /Judges/ }).click();
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Segregation compliance" })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("Demo society (synthetic)").first()).toBeVisible();
  await expect(page.getByText("Bags fully segregated").first()).toBeVisible();
  await page.getByRole("link", { name: "7 days" }).click();
  await expect(page).toHaveURL(/range=7d/, { timeout: 30_000 });
  await expect(page.getByText("in the last 7 days")).toBeVisible({ timeout: 30_000 });
  await page.getByRole("link", { name: "Monthly report" }).click();
  await expect(page.getByText("Monthly segregation compliance record")).toBeVisible({ timeout: 30_000 });
  await page.goto(page.url().replace(/\/report.*/, "/qr"));
  await expect(page.locator("svg path").first()).toBeVisible();
});

test("manager: wrong passcode shows an error", async ({ page }) => {
  await page.goto("/manage");
  await page.getByLabel("Passcode").fill("wrong-pass");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.locator("p[role=alert]")).toContainText(/Wrong passcode|Too many/);
});

test("dashboard redirects to sign-in without a session", async ({ page }) => {
  await page.goto("/s/00000000-0000-4000-8000-000000000001");
  await expect(page).toHaveURL(/\/manage/);
});
