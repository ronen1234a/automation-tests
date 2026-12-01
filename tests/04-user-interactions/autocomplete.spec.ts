import { expect, test } from "../../support/fixtures";

test.describe("Autocomplete", () => {
  test.beforeEach(async ({ autocompletePage }) => {
    await autocompletePage.open();
  });

  test("keeps the suggestion list hidden until the user types", async ({ autocompletePage: page }) => {
    await expect(page.list).toBeHidden();
  });

  test("suggests only cities that contain the query", async ({ autocompletePage: page }) => {
    await page.input.pressSequentially("תל");
    await expect(page.options).toHaveCount(2);
    for (const option of await page.options.all()) await expect(option).toContainText("תל");
  });

  test("selects a suggestion, fills the input and closes the list", async ({ autocompletePage: page }) => {
    await page.pick("חי", "חיפה");
    await expect(page.input).toHaveValue("חיפה");
    await expect(page.result).toHaveText("חיפה");
    await expect(page.list).toBeHidden();
  });

  test("shows a 'no results' item for an unknown query", async ({ autocompletePage: page }) => {
    await page.input.pressSequentially("zzz");
    await expect(page.noResults).toBeVisible();
    await expect(page.options).toHaveCount(0);
  });

  test("hides the list again when the input is cleared", async ({ autocompletePage: page }) => {
    await page.input.pressSequentially("רמת");
    await expect(page.list).toBeVisible();
    await page.input.clear();
    await expect(page.list).toBeHidden();
  });
});
