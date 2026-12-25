import { expect, test } from "@playwright/test";

test("home page loads cleanly with no horizontal overflow and navigates to Solutions Lab", async ({
  page,
}) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: /operational friction costs more/i }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /start business assessment/i }).first(),
  ).toBeVisible();

  // Check zero horizontal overflow at current viewport (tested on desktop & mobile projects)
  const hasOverflow = await page.evaluate(() => {
    return document.documentElement.scrollWidth > document.documentElement.clientWidth;
  });
  expect(hasOverflow).toBe(false);

  // Navigate to Solutions Lab via direct route & filter
  await page.goto("/solutions");
  await expect(page.getByRole("heading", { name: /working explorations/i })).toBeVisible();
  await page.getByLabel(/implementation status/i).selectOption("Prototype");
  await expect(page.getByText(/Unified Enquiry Intake/i)).toBeVisible();

  await page.getByRole("link", { name: /Unified Enquiry Intake/i }).click();
  await expect(page).toHaveURL(/\/solutions\/unified-enquiry-intake/);
  await expect(page.getByText(/honest status note/i)).toBeVisible();
});

test("insights index and article detail render cleanly", async ({ page }) => {
  await page.goto("/insights");
  await page.getByRole("link", { name: /diagnosing the workflow/i }).first().click();
  await expect(page).toHaveURL(/\/insights\/diagnose-before-buying-software/);
  await expect(page.getByText(/editorial note/i)).toBeVisible();
});

test("business assessment validates step 1 before advancing", async ({ page }) => {
  await page.goto("/business-assessment");
  await page.getByRole("button", { name: /continue/i }).click();
  await expect(page.getByText(/please enter your business name/i)).toBeVisible();

  await page.getByLabel(/business name/i).fill("Test Studio Ltd");
  await page.getByLabel(/sector or industry/i).selectOption("Retail & wholesale");
  await page.getByRole("button", { name: /continue/i }).click();
  await expect(page.getByRole("heading", { name: /where does the friction show up/i })).toBeVisible();
});

test("contact page shows direct contact channels and validates form", async ({ page }) => {
  await page.goto("/contact");
  await expect(page.getByText("vectoroneke@gmail.com").first()).toBeVisible();
  await expect(page.getByText("+254716356483").first()).toBeVisible();

  await page.getByRole("button", { name: /send enquiry/i }).click();
  await expect(page.getByText(/please enter your name/i)).toBeVisible();
});

test("admin routes fail closed without private data exposure", async ({ page }) => {
  await page.goto("/admin");
  await expect(page.locator("body")).not.toContainText("Sample Hardware Ltd");
  // Either redirected to login or showing honest Supabase setup notice
  const text = await page.textContent("body");
  expect(text).toMatch(/sign in|supabase setup pending/i);
});
