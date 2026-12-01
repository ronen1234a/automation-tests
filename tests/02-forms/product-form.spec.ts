import type { ProductErrorField } from "../../pages";
import { expect, test } from "../../support/fixtures";
import { fmt, text } from "../../support/text";
import type { InvalidProductCase, Product } from "../../support/types";
import products from "../../test-data/products.json";

const validProduct = products.valid as Product;
const invalidCases = products.invalidCases as InvalidProductCase[];

test.describe("Product form", () => {
  test.beforeEach(async ({ productFormPage }) => {
    await productFormPage.open();
  });

  test("creates a product and echoes the submitted data", async ({ productFormPage: page }) => {
    await page.fill(validProduct);
    await page.submit();

    await expect(page.successBox).toBeVisible();
    await expect(page.successText).toHaveText(fmt(text.productForm.success, { name: validProduct.productName }));
    for (const error of await page.allErrors.all()) await expect(error).toBeEmpty();

    // Contract check: the summary is JSON, so compare objects instead of fragile text.
    const summary = JSON.parse((await page.summary.textContent()) ?? "null");
    expect(summary).toEqual(validProduct);
  });

  test("accepts a product without the optional sale price and 'featured' flag", async ({ productFormPage: page }) => {
    await page.fill({ ...validProduct, salePrice: "", featured: false });
    await page.submit();
    await expect(page.successBox).toBeVisible();
  });

  test("shows every required-field error on an empty submit", async ({ productFormPage: page }) => {
    await page.submit();

    for (const [field, message] of Object.entries(text.productForm.required)) {
      await expect.soft(page.error(field as ProductErrorField), field).toHaveText(message);
    }
    await expect(page.error("sale-price")).toBeEmpty(); // optional field
    await expect(page.successBox).toBeHidden();
  });

  test.describe("field validation (data-driven from test data)", () => {
    for (const { title, field, value, error } of invalidCases) {
      test(`rejects ${title}`, async ({ productFormPage: page }) => {
        await page.fill(validProduct);
        await page.setField(field, value);
        await page.submit();

        await expect(page.error(field)).toHaveText(error);
        await expect(page.successBox).toBeHidden();
      });
    }
  });

  test("clears a field's error as soon as the user edits it", async ({ productFormPage: page }) => {
    await page.submit();
    await expect(page.error("sku")).not.toBeEmpty();

    await page.field("sku").pressSequentially("A");
    await expect(page.error("sku")).toBeEmpty();
  });

  test("reset clears values, errors and the success message", async ({ productFormPage: page }) => {
    await page.fill(validProduct);
    await page.submit();
    await expect(page.successBox).toBeVisible();

    await page.resetButton.click();

    await expect(page.successBox).toBeHidden();
    await expect(page.field("product-name")).toHaveValue("");
    await expect(page.category).toHaveValue("");
    await expect(page.confirm).not.toBeChecked();
  });
});
