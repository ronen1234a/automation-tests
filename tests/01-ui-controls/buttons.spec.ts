import { expect, test } from "../../support/fixtures";
import { text } from "../../support/text";

test.describe("Buttons", () => {
  test.beforeEach(async ({ buttonsPage }) => {
    await buttonsPage.open();
  });

  test.describe("mouse actions", () => {
    test("registers a regular click", async ({ buttonsPage: page }) => {
      await page.clickButton.click();
      await expect(page.result).toHaveText(text.buttons.click);
    });

    test("registers a double click", async ({ buttonsPage: page }) => {
      await page.doubleClickButton.dblclick();
      await expect(page.result).toHaveText(text.buttons.doubleClick);
    });

    test("registers a right click (context menu)", async ({ buttonsPage: page }) => {
      await page.rightClickButton.click({ button: "right" });
      await expect(page.result).toHaveText(text.buttons.rightClick);
    });

    test("ignores a single click on the double-click button", async ({ buttonsPage: page }) => {
      // Negative check: the handler must not fire on the wrong event type.
      await page.doubleClickButton.click();
      await expect(page.result).toHaveText("—");
    });
  });

  test.describe("counter", () => {
    test("starts at zero", async ({ buttonsPage: page }) => {
      await expect(page.counterValue).toHaveText("0");
    });

    test("increments, decrements below zero and resets", async ({ buttonsPage: page }) => {
      await page.changeCounterBy(3);
      await expect(page.counterValue).toHaveText("3");

      await page.changeCounterBy(-5);
      await expect(page.counterValue).toHaveText("-2");

      await page.reset.click();
      await expect(page.counterValue).toHaveText("0");
    });
  });

  test.describe("disabled button", () => {
    test("is disabled until the checkbox enables it", async ({ buttonsPage: page }) => {
      await expect(page.disabledButton).toBeDisabled();

      await page.enableCheckbox.check();
      await expect(page.disabledButton).toBeEnabled();
      await page.disabledButton.click();
      await expect(page.disabledResult).toHaveText(text.buttons.disabledClicked);
    });

    test("is disabled again when the checkbox is cleared", async ({ buttonsPage: page }) => {
      await page.enableCheckbox.check();
      await page.enableCheckbox.uncheck();
      await expect(page.disabledButton).toBeDisabled();
      await expect(page.disabledResult).toBeEmpty();
    });
  });
});
