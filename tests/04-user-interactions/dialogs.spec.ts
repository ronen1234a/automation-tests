import type { ModalPage } from "../../pages";
import { expect, test } from "../../support/fixtures";
import { fmt, text } from "../../support/text";

/**
 * Playwright auto-dismisses native dialogs unless the test handles them.
 * Unlike Cypress, prompt() is a real dialog here: the test types the answer into it.
 */
test.describe("Native dialogs (alert / confirm / prompt)", () => {
  test.beforeEach(async ({ alertsPage }) => {
    await alertsPage.open();
  });

  test("shows an alert with the expected message", async ({ page, alertsPage }) => {
    // Recording every dialog both asserts the message and proves exactly one fired.
    const seen: Array<{ type: string; message: string }> = [];
    page.on("dialog", (d) => {
      seen.push({ type: d.type(), message: d.message() });
      void d.accept();
    });

    await alertsPage.alertButton.click();
    await expect(alertsPage.result).toHaveText(text.dialogs.alertClosed);
    expect(seen).toEqual([{ type: "alert", message: text.dialogs.alertText }]);
  });

  test("accepts a confirm", async ({ page, alertsPage }) => {
    let message = "";
    page.once("dialog", (d) => {
      message = d.message();
      void d.accept();
    });

    await alertsPage.confirmButton.click();
    await expect(alertsPage.result).toHaveText(text.dialogs.confirmAccepted);
    expect(message).toBe(text.dialogs.confirmText);
  });

  test("dismisses a confirm", async ({ page, alertsPage }) => {
    page.once("dialog", (d) => void d.dismiss());
    await alertsPage.confirmButton.click();
    await expect(alertsPage.result).toHaveText(text.dialogs.confirmDismissed);
  });

  test("answers a prompt", async ({ page, alertsPage }) => {
    // The handler must be registered BEFORE the click: an open dialog blocks the page,
    // so `click()` itself doesn't resolve until something answers the dialog.
    let type = "";
    page.once("dialog", (d) => {
      type = d.type();
      void d.accept("Playwright");
    });

    await alertsPage.promptButton.click();
    await expect(alertsPage.result).toHaveText(fmt(text.dialogs.promptAnswered, { value: "Playwright" }));
    expect(type).toBe("prompt");
  });

  test("cancels a prompt", async ({ page, alertsPage }) => {
    page.once("dialog", (d) => void d.dismiss()); // dismiss = user pressed Cancel → null
    await alertsPage.promptButton.click();
    await expect(alertsPage.result).toHaveText(text.dialogs.promptCancelled);
  });
});

test.describe("Modal window", () => {
  test.beforeEach(async ({ modalPage }) => {
    await modalPage.open();
  });

  test("opens hidden-by-default modal and focuses its input", async ({ modalPage: page }) => {
    await expect(page.overlay).toBeHidden();
    await page.openModal();
    await expect(page.noteInput).toBeFocused();
  });

  test("confirms without a note", async ({ modalPage: page }) => {
    await page.openModal();
    await page.confirmButton.click();
    await expect(page.overlay).toBeHidden();
    await expect(page.result).toHaveText(text.dialogs.modalConfirmed);
  });

  test("confirms with a trimmed note", async ({ modalPage: page }) => {
    await page.openModal();
    await page.noteInput.fill("  ship it  ");
    await page.confirmButton.click();
    await expect(page.result).toHaveText(fmt(text.dialogs.modalConfirmedWithNote, { note: "ship it" }));
  });

  test("clears the previous note when reopened", async ({ modalPage: page }) => {
    await page.openModal();
    await page.noteInput.fill("old note");
    await page.cancelButton.click();
    await page.openModal();
    await expect(page.noteInput).toHaveValue("");
  });

  // Every close path must lead to the same hidden state, with a distinct reason.
  const closePaths: Array<{ title: string; action: (page: ModalPage) => Promise<void>; expected: string }> = [
    { title: "Cancel button", action: (p) => p.cancelButton.click(), expected: text.dialogs.modalCancelled },
    { title: "X button", action: (p) => p.closeButton.click(), expected: text.dialogs.modalClosedX },
    { title: "Escape key", action: (p) => p.page.keyboard.press("Escape"), expected: text.dialogs.modalClosedEscape },
    {
      title: "click on the backdrop",
      action: (p) => p.overlay.click({ position: { x: 5, y: 5 } }), // top-left corner, outside the dialog box
      expected: text.dialogs.modalClosedOutside,
    },
  ];

  for (const { title, action, expected } of closePaths) {
    test(`closes via ${title}`, async ({ modalPage: page }) => {
      await page.openModal();
      await action(page);
      await expect(page.overlay).toBeHidden();
      await expect(page.result).toHaveText(expected);
    });
  }

  test("ignores clicks inside the dialog box", async ({ modalPage: page }) => {
    await page.openModal();
    await page.title.click();
    await expect(page.dialog).toBeVisible();
  });
});
