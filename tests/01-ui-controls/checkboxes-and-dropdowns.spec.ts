import type { Fruit } from "../../pages";
import { expect, test } from "../../support/fixtures";
import { text } from "../../support/text";

test.describe("Checkboxes and radio buttons", () => {
  test.beforeEach(async ({ checkboxesPage }) => {
    await checkboxesPage.open();
  });

  test("lists selected fruits in the order they appear", async ({ checkboxesPage: page }) => {
    await page.fruit("banana").check();
    await page.fruit("apple").check();
    await expect(page.fruitsResult).toHaveText("תפוח, בננה");
  });

  test("'select all' checks every fruit, and unchecking it clears them", async ({ checkboxesPage: page }) => {
    await page.selectAll.check();
    await expect(page.allFruits).toHaveCount(4);
    for (const fruit of await page.allFruits.all()) await expect(fruit).toBeChecked();
    await expect(page.fruitsResult).toHaveText(text.selection.allFruits);

    await page.selectAll.uncheck();
    for (const fruit of await page.allFruits.all()) await expect(fruit).not.toBeChecked();
    await expect(page.fruitsResult).toHaveText(text.selection.noFruits);
  });

  test("puts 'select all' into the indeterminate state on partial selection", async ({ checkboxesPage: page }) => {
    await page.fruit("orange").check();
    await expect(page.selectAll).toBeChecked({ indeterminate: true });
    await expect(page.selectAll).toHaveJSProperty("checked", false);
  });

  test("checks 'select all' automatically when every fruit is selected manually", async ({ checkboxesPage: page }) => {
    for (const f of ["apple", "banana", "orange", "grapes"] as Fruit[]) await page.fruit(f).check();
    await expect(page.selectAll).toBeChecked();
    await expect(page.selectAll).toHaveJSProperty("indeterminate", false);
  });

  test("defaults to size M and allows only one size at a time", async ({ checkboxesPage: page }) => {
    await expect(page.size("m")).toBeChecked();
    await expect(page.sizeResult).toHaveText("M");

    await page.size("l").check();
    await expect(page.size("l")).toBeChecked();
    await expect(page.size("m")).not.toBeChecked();
    await expect(page.sizeResult).toHaveText("L");
  });

  test("keeps the sold-out size XL disabled", async ({ checkboxesPage: page }) => {
    await expect(page.size("xl")).toBeDisabled();
  });
});

test.describe("Dropdowns", () => {
  test.beforeEach(async ({ dropdownsPage }) => {
    await dropdownsPage.open();
  });

  test("keeps the city list disabled until a country is chosen", async ({ dropdownsPage: page }) => {
    await expect(page.city).toBeDisabled();
    await expect(page.locationResult).toHaveText("—");
  });

  test("loads cities that belong to the selected country", async ({ dropdownsPage: page }) => {
    await page.country.selectOption("FR");
    await expect(page.city).toBeEnabled();
    // expect.poll retries a computed value the same way web-first assertions retry a locator.
    await expect
      .poll(() => page.cityOptions.evaluateAll((opts) => opts.map((o) => (o as HTMLOptionElement).value)))
      .toEqual(["paris", "lyon", "marseille"]);
  });

  test("shows the full 'country - city' selection", async ({ dropdownsPage: page }) => {
    await page.chooseLocation("IL", "haifa");
    await expect(page.locationResult).toHaveText("ישראל - חיפה");
  });

  test("resets the city when the country changes", async ({ dropdownsPage: page }) => {
    await page.chooseLocation("US", "chicago");
    await page.country.selectOption("IL");
    await expect(page.city).toHaveValue("");
    await expect(page.locationResult).toHaveText("ישראל");
  });

  test("supports multi-select", async ({ dropdownsPage: page }) => {
    await page.languages.selectOption(["he", "en", "ru"]);
    await expect(page.languages).toHaveValues(["he", "en", "ru"]);
    await expect(page.languagesResult).toHaveText("עברית, אנגלית, רוסית");
  });
});
