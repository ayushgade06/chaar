import { expect, test } from "@playwright/test";
import path from "node:path";

test("collector: PIN sign-in → pick flat → declare bag → photo → verdict → household card", async ({ page }) => {
  await page.goto("/collect");
  await page.getByRole("button", { name: "Sunita (demo)" }).click();
  for (const d of "1234") await page.getByRole("button", { name: d, exact: true }).click();
  await expect(page.getByText("Scan door")).toBeVisible({ timeout: 30_000 });

  await page.getByPlaceholder("Type flat number").fill("A-205");
  await page.getByRole("button", { name: "A-205", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Which bag is this?" })).toBeVisible();
  await page.getByRole("button", { name: /^Dry$/ }).click();
  // The capture step opens the phone camera (input capture=environment); give it a file directly.
  await page.locator('input[type="file"]').setInputFiles(path.join(__dirname, "..", "public", "samples", "sample-2.jpg"));

  await expect(page.getByRole("button", { name: /Done/ })).toBeVisible({ timeout: 60_000 });
  await expect(page.getByText(/Segregated correctly|Not segregated/).first()).toBeVisible();

  await page.getByRole("button", { name: /Done/ }).click();
  await expect(page.getByText("Scan door")).toBeVisible();

  await page.getByRole("button", { name: "History" }).click();
  await expect(page.getByText("A-205").first()).toBeVisible();
});

test("household card: switch language", async ({ page, request }) => {
  const login = await request.post("/api/auth/collector", {
    data: { societyId: "00000000-0000-4000-8000-000000000001", collectorId: "00000000-0000-4000-8000-0000000000c2", pin: "5678" },
  });
  expect(login.ok()).toBeTruthy();
  const { households } = await (await request.get("/api/households")).json();
  await page.goto(`/h/${households[0].token}`);
  await expect(page.getByText("Synthetic").first()).toBeVisible();
  await page.getByRole("button", { name: "English" }).click();
  await expect(page.getByText("What goes where").first()).toBeVisible();
  await page.getByRole("button", { name: "हिन्दी" }).click();
  await expect(page.getByText("क्या कहाँ जाता है")).toBeVisible();
});
