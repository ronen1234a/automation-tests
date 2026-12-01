import { expect, test } from "../../support/fixtures";

const TABS = [1, 2, 3] as const;

test.describe("Tabs and accordion", () => {
  test.beforeEach(async ({ tabsPage }) => {
    await tabsPage.open();
  });

  test.describe("tabs", () => {
    test("shows only the first tab's content by default", async ({ tabsPage: page }) => {
      await expect(page.tab(1)).toContainClass("active");
      await expect(page.tab(1)).toHaveAttribute("aria-selected", "true");
      await expect(page.content(1)).toBeVisible();
      await expect(page.content(2)).toBeHidden();
      await expect(page.content(3)).toBeHidden();
    });

    // Check every tab: exactly one active tab and one visible panel at any time.
    for (const n of TABS) {
      test(`activates tab ${n} and its panel exclusively`, async ({ tabsPage: page }) => {
        await page.tab(n).click();

        for (const other of TABS) {
          const active = other === n;
          await expect(page.tab(other)).toHaveAttribute("aria-selected", String(active));
          if (active) await expect(page.content(other)).toBeVisible();
          else await expect(page.content(other)).toBeHidden();
        }
      });
    }
  });

  test.describe("accordion (native <details>)", () => {
    test("is collapsed by default", async ({ tabsPage: page }) => {
      await expect(page.accordion(1)).not.toHaveAttribute("open");
      await expect(page.accordionContent(1)).toBeHidden();
    });

    test("expands and collapses on summary click", async ({ tabsPage: page }) => {
      await page.accordionTitle(1).click();
      await expect(page.accordion(1)).toHaveAttribute("open");
      await expect(page.accordionContent(1)).toBeVisible();

      await page.accordionTitle(1).click();
      await expect(page.accordionContent(1)).toBeHidden();
    });

    test("lets several sections be open at once", async ({ tabsPage: page }) => {
      await page.accordionTitle(1).click();
      await page.accordionTitle(2).click();
      await expect(page.accordionContent(1)).toBeVisible();
      await expect(page.accordionContent(2)).toBeVisible();
    });
  });
});
