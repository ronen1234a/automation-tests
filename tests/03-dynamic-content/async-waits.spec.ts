import { freezeClock } from "../../support/clock";
import { expect, test } from "../../support/fixtures";
import { fmt, text } from "../../support/text";

/**
 * Two strategies for time-based UI:
 *  - Real time + explicit timeout: proves the app works end-to-end, but is slow.
 *  - page.clock: fakes timers, so tests are fast and deterministic.
 * Never use a fixed page.waitForTimeout(ms): wait for a state, not for a duration.
 */
test.describe("Async content and waits", () => {
  test.describe("real timers", () => {
    test.beforeEach(async ({ asyncPage }) => {
      await asyncPage.open();
    });

    test("shows a loader, then data (auto-retrying assertions, no hard wait)", async ({ asyncPage: page }) => {
      await page.loadButton.click();
      await expect(page.loadButton).toBeDisabled();
      await expect(page.loader).toBeVisible();

      await expect(page.loadedData).toBeVisible();
      await expect(page.loadedData).toContainText(text.async.loaded);
      await expect(page.loader).toBeHidden();
      await expect(page.loadedItems).toHaveCount(3);
      await expect(page.loadButton).toBeEnabled();
    });

    test("waits for a slow element with an explicit per-assertion timeout", async ({ asyncPage: page }) => {
      await page.delayedButton.click();
      await expect(page.delayedContainer).toContainText(text.async.waiting);
      // Raise the timeout only where it's needed instead of globally.
      await expect(page.delayedElement).toHaveText(text.async.delayed, { timeout: 7_000 });
    });
  });

  test.describe("fake timers (page.clock)", () => {
    test.beforeEach(async ({ page, asyncPage }) => {
      await freezeClock(page); // before navigation, so the page's scripts see the fake clock
      await asyncPage.open();
    });

    test("renders the 5-second element instantly by advancing the clock", async ({ page, asyncPage }) => {
      await asyncPage.delayedButton.click();
      await expect(asyncPage.delayedElement).toHaveCount(0);

      await page.clock.runFor(4_999);
      await expect(asyncPage.delayedElement).toHaveCount(0); // boundary: one ms early
      await page.clock.runFor(1);
      await expect(asyncPage.delayedElement).toHaveText(text.async.delayed);
    });

    test("tracks progress to 100% and shows completion", async ({ page, asyncPage }) => {
      await asyncPage.progressButton.click();

      await page.clock.runFor(150 * 10); // 10 steps of 5%
      await expect(asyncPage.progressValue).toHaveText("50");
      await expect(asyncPage.progressBar).toHaveAttribute("style", /width: 50%/);
      await expect(asyncPage.progressDone).toBeHidden();

      await page.clock.runFor(150 * 10);
      await expect(asyncPage.progressValue).toHaveText("100");
      await expect(asyncPage.progressDone).toBeVisible();
    });

    test("enables a button only after 3 seconds", async ({ page, asyncPage }) => {
      await asyncPage.enableLaterTrigger.click();
      await page.clock.runFor(2_900);
      await expect(asyncPage.enableLaterTarget).toBeDisabled();
      await page.clock.runFor(100);
      await expect(asyncPage.enableLaterTarget).toBeEnabled();
      await asyncPage.enableLaterTarget.click();
      await expect(asyncPage.enableLaterTarget).toHaveText(text.async.clickedLater);
    });

    test("makes a random delay deterministic by stubbing Math.random", async ({ page, asyncPage }) => {
      // Random input = flaky test. Control it: random() = 0.5 → 1000 + 2500 = 3500 ms.
      await page.evaluate(() => {
        Math.random = () => 0.5;
      });

      await asyncPage.randomButton.click();
      await expect(asyncPage.randomResult).toHaveText(text.async.waiting);
      await page.clock.runFor(3_500);
      await expect(asyncPage.randomResult).toHaveText(fmt(text.async.randomDone, { s: "3.5" }));
    });
  });
});
