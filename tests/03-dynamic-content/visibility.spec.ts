import { expect, test } from "../../support/fixtures";

test.describe("Element visibility", () => {
  test.beforeEach(async ({ visibilityPage }) => {
    await visibilityPage.open();
  });

  test("hides and shows an element that stays in the DOM", async ({ visibilityPage: page }) => {
    await expect(page.toggleBox).toBeVisible();
    await page.toggleButton.click();
    await expect(page.toggleBox).toHaveCount(1);
    await expect(page.toggleBox).toBeHidden();
    await page.toggleButton.click();
    await expect(page.toggleBox).toBeVisible();
  });

  test("removes an element from the DOM and restores it", async ({ visibilityPage: page }) => {
    await page.removeButton.click();
    // `toHaveCount(0)` (not in the DOM) is a stronger claim than `toBeHidden` (also passes for CSS-hidden).
    await expect(page.removableBox).toHaveCount(0);

    await page.restoreButton.click();
    await expect(page.removableBox).toBeVisible();
  });

  test("restore is idempotent: it never duplicates the element", async ({ visibilityPage: page }) => {
    await page.restoreButton.click();
    await page.restoreButton.click();
    await expect(page.removableBox).toHaveCount(1);
  });

  test("knows how Playwright treats each CSS hiding technique", async ({ visibilityPage: page }) => {
    await expect(page.displayNone).toBeHidden();
    await expect(page.visibilityHidden).toBeHidden();
    // Gotcha: unlike Cypress, Playwright counts opacity:0 as VISIBLE (it has a box and can be clicked).
    // Assert the CSS itself when "transparent" is the behaviour under test.
    await expect(page.opacityZero).toBeVisible();
    await expect(page.opacityZero).toHaveCSS("opacity", "0");
    await expect(page.visibleBox).toBeVisible();
  });
});
