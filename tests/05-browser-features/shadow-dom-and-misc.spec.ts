import { freezeClock } from "../../support/clock";
import { expect, test } from "../../support/fixtures";
import { text } from "../../support/text";

test.describe("Shadow DOM, toast and scrolling", () => {
  test("clicks a button inside an open shadow root", async ({ miscPage: page }) => {
    await page.open();
    // No special API: Playwright locators pierce open shadow roots automatically.
    await page.shadowButton.click();
    await expect(page.shadowResult).toHaveText(text.misc.shadowClicked);
  });

  test.describe("toast (fake timers)", () => {
    test.beforeEach(async ({ page, miscPage }) => {
      await freezeClock(page);
      await miscPage.open();
    });

    test("shows a toast that disappears after 3 seconds", async ({ page, miscPage }) => {
      await miscPage.toastButton.click();
      await expect(miscPage.toast).toBeVisible();
      await expect(miscPage.toast).toHaveText(text.misc.toast);

      await page.clock.runFor(3_000);
      await expect(miscPage.toast).toBeHidden();
    });

    test("restarts the toast timer on a second click", async ({ page, miscPage }) => {
      await miscPage.toastButton.click();
      await page.clock.runFor(2_000);
      await miscPage.toastButton.click();
      await page.clock.runFor(2_000); // 4s after the first click, only 2s after the second
      await expect(miscPage.toast).toBeVisible();
      await page.clock.runFor(1_000);
      await expect(miscPage.toast).toBeHidden();
    });
  });

  test("scrolls inside a container to reach a hidden button", async ({ miscPage: page }) => {
    await page.open();
    await page.scrollBottomButton.scrollIntoViewIfNeeded();
    await expect(page.scrollBottomButton).toBeInViewport();
    await page.scrollBottomButton.click();
    await expect(page.result).toHaveText(text.misc.scrollClicked);
    await expect.poll(() => page.scrollBox.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  });
});
