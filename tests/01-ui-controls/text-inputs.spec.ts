import { expect, test } from "../../support/fixtures";
import { text } from "../../support/text";

test.describe("Text inputs", () => {
  test.beforeEach(async ({ inputsPage }) => {
    await inputsPage.open();
  });

  test("echoes free text as the user types", async ({ inputsPage: page }) => {
    await page.textInput.pressSequentially("Hello Playwright");
    await expect(page.textEcho).toHaveText("Hello Playwright");
  });

  test("toggles password visibility", async ({ inputsPage: page }) => {
    await page.passwordInput.fill("Secret!23");
    await expect(page.passwordInput).toHaveAttribute("type", "password");

    await expect(page.togglePassword).toHaveText(text.inputs.showPassword);
    await page.togglePassword.click();
    await expect(page.passwordInput).toHaveAttribute("type", "text");
    await expect(page.passwordInput).toHaveValue("Secret!23");
    await expect(page.togglePassword).toHaveText(text.inputs.hidePassword);

    await page.togglePassword.click();
    await expect(page.passwordInput).toHaveAttribute("type", "password");
  });

  test.describe("number field boundaries (1–100)", () => {
    // Boundary-value analysis: edges and one step outside each edge.
    const cases = [
      { value: "0", valid: false },
      { value: "1", valid: true },
      { value: "100", valid: true },
      { value: "101", valid: false },
      { value: "-7", valid: false },
    ];

    for (const { value, valid } of cases) {
      test(`${valid ? "accepts" : "rejects"} ${value}`, async ({ inputsPage: page }) => {
        await page.numberInput.fill(value);
        await expect(page.numberError).toHaveText(valid ? "" : text.inputs.numberRangeError);
      });
    }

    test("clears the error once the value is fixed", async ({ inputsPage: page }) => {
      await page.numberInput.fill("150");
      await expect(page.numberError).not.toBeEmpty();
      await page.numberInput.fill("50");
      await expect(page.numberError).toBeEmpty();
    });
  });

  test.describe("textarea", () => {
    test("counts characters live", async ({ inputsPage: page }) => {
      await page.textarea.pressSequentially("abc");
      await expect(page.charCount).toHaveText("3");
    });

    test("enforces maxlength of 100 characters", async ({ inputsPage: page }) => {
      // Real key presses, like a user typing past the limit; the browser drops the extra 20.
      await page.textarea.pressSequentially("x".repeat(120));
      await expect(page.textarea).toHaveValue("x".repeat(100));
      await expect(page.charCount).toHaveText("100");
    });
  });

  test("locks the read-only and disabled fields", async ({ inputsPage: page }) => {
    // `toBeEditable` is false for both readonly and disabled fields; check each locking mechanism explicitly.
    await expect(page.readonlyInput).not.toBeEditable();
    await expect(page.readonlyInput).toHaveJSProperty("readOnly", true);
    await expect(page.readonlyInput).toHaveValue("ערך קבוע");

    await expect(page.disabledInput).toBeDisabled();
    await expect(page.disabledInput).toHaveValue("לא ניתן לערוך");
  });

  test("clears all editable fields with one click", async ({ inputsPage: page }) => {
    await page.textInput.fill("text");
    await page.passwordInput.fill("pass");
    await page.numberInput.fill("500");
    await page.textarea.fill("long text");

    await page.clearAll.click();

    for (const field of [page.textInput, page.passwordInput, page.numberInput, page.textarea]) {
      await expect(field).toHaveValue("");
    }
    await expect(page.textEcho).toBeEmpty();
    await expect(page.charCount).toHaveText("0");
    await expect(page.numberError).toBeEmpty();
  });
});
