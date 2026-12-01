import { env } from "../../support/env";
import { expect, test } from "../../support/fixtures";
import { fmt, text } from "../../support/text";

// Every Playwright test gets a fresh browser context, so storage and cookies always start clean.
test.describe("localStorage and cookies", () => {
  const value = "qa-automation";

  test.describe("localStorage", () => {
    test.beforeEach(async ({ storagePage }) => {
      await storagePage.open();
    });

    test("saves the value to localStorage (verified at the storage layer)", async ({ storagePage: page }) => {
      await page.saveValue(value);
      await expect(page.result).toHaveText(fmt(text.storage.saved, { value }));

      // Verify the real side effect, not only the UI message.
      expect(await page.storedValue()).toBe(value);
    });

    test("reports when nothing is stored", async ({ storagePage: page }) => {
      await page.load.click();
      await expect(page.result).toHaveText(text.storage.empty);
    });

    test("clears the stored value", async ({ storagePage: page }) => {
      await page.saveValue(value);
      await page.clear.click();
      await expect(page.result).toHaveText(text.storage.cleared);
      expect(await page.storedValue()).toBeNull();
    });

    test("survives a page reload", async ({ page, storagePage }) => {
      await storagePage.saveValue(value);
      await page.reload();
      await storagePage.load.click();
      await expect(storagePage.result).toHaveText(fmt(text.storage.loaded, { value }));
    });
  });

  test("loads a value seeded before the app starts", async ({ storagePage: page }) => {
    // Seeding state directly is faster than driving the UI to create it.
    await page.seed("seeded");
    await page.open();
    await page.load.click();
    await expect(page.result).toHaveText(fmt(text.storage.loaded, { value: "seeded" }));
  });

  test.describe("cookies", () => {
    test.beforeEach(async ({ storagePage }) => {
      await storagePage.open();
    });

    test("creates the practice cookie", async ({ context, storagePage: page }) => {
      await page.setCookie.click();
      await expect(page.cookieResult).toHaveText(text.storage.cookieCreated);

      const cookies = await context.cookies();
      expect(cookies.find((c) => c.name === page.cookieName)).toMatchObject({ value: "hello123", path: "/" });
    });

    test("reads cookies set by the test", async ({ context, storagePage: page }) => {
      await context.addCookies([{ name: "qaSession", value: "abc", url: env.baseUrl }]);
      await page.readCookies.click();
      await expect(page.cookieResult).toContainText("qaSession=abc");
    });
  });
});
