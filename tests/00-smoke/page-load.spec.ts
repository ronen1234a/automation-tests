import { env } from "../../support/env";
import { expect, test } from "../../support/fixtures";

/**
 * Smoke: fast, broad checks that the page is up and structurally sound.
 * If these fail, deeper specs will fail for the same reason.
 */
test.describe("Smoke: practice page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(env.practicePath);
  });

  test("loads with the expected title, language and direction", async ({ page }) => {
    await expect(page).toHaveTitle(/דף תרגול אוטומציה/);
    await expect(page.locator("html")).toHaveAttribute("lang", "he");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  });

  test("shows the demo disclaimer banner", async ({ page }) => {
    // toHaveText normalizes whitespace, so markup indentation around the text doesn't matter.
    const banner = page.getByTestId("demo-banner");
    await expect(banner).toBeVisible();
    await expect(banner).toHaveText("⚠️ דף דמו לתרגול בדיקות אוטומציה — לא מערכת אמיתית.");
  });

  test("every navigation link targets an existing section", async ({ page }) => {
    const links = page.getByTestId("nav").locator("a");
    await expect(links).toHaveCount(22);

    for (const href of await links.evaluateAll((as) => as.map((a) => a.getAttribute("href")!))) {
      // A broken anchor is a silent UX bug; soft assertions report every broken link, not just the first.
      await expect.soft(page.locator(href), `anchor ${href}`).toHaveCount(1);
    }
  });
});
