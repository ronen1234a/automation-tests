import { expect, test } from "../../support/fixtures";

test.describe("Products table", () => {
  test.beforeEach(async ({ tablePage }) => {
    await tablePage.open();
  });

  test("renders the seed data with correct totals", async ({ tablePage: page }) => {
    await expect(page.rows).toHaveCount(8);
    await expect(page.rowCount).toHaveText("8");
    await expect(page.stockTotal).toHaveText("872");
  });

  test("shows 'out of stock' instead of zero", async ({ tablePage: page }) => {
    await expect(page.row(8).getByTestId("cell-stock")).toHaveText("אזל");
  });

  // An array passed to toHaveText checks every cell, in order, and retries until it matches.
  test.describe("search", () => {
    test("filters by category and recalculates totals", async ({ tablePage: page }) => {
      await page.filter("תאורה");
      await expect(page.rows).toHaveCount(2);
      await expect(page.column("category")).toHaveText(["תאורה", "תאורה"]);
      await expect(page.stockTotal).toHaveText("240");
    });

    test("filters by product name (partial match)", async ({ tablePage: page }) => {
      await page.filter("מנורת");
      await expect(page.column("product")).toHaveText(["מנורת שולחן"]);
    });

    test("shows a 'no results' message for an unknown term", async ({ tablePage: page }) => {
      await page.filter("xyz-not-found");
      await expect(page.rows).toHaveCount(0);
      await expect(page.noResults).toBeVisible();
      await expect(page.rowCount).toHaveText("0");
    });

    test("restores all rows when the search is cleared", async ({ tablePage: page }) => {
      await page.filter("ריהוט");
      await page.filter("");
      await expect(page.rows).toHaveCount(8);
      await expect(page.noResults).toBeHidden();
    });
  });

  test.describe("sorting", () => {
    test("sorts by id descending on the second header click", async ({ tablePage: page }) => {
      await page.sortBy("id", "desc");
      await expect(page.header("id")).toHaveAttribute("data-direction", "desc");
      await expect(page.column("id")).toHaveText(["8", "7", "6", "5", "4", "3", "2", "1"]);
    });

    test("sorts numerically (not alphabetically) by stock", async ({ tablePage: page }) => {
      await page.sortBy("stock");
      // Sorting uses raw numbers, so the 0-stock row ("אזל") comes first.
      await expect(page.column("stock")).toHaveText(["אזל", "5", "12", "35", "40", "80", "200", "500"]);
    });

    test("keeps the active filter while sorting", async ({ tablePage: page }) => {
      await page.filter("ציוד");
      await page.sortBy("stock", "desc");
      await expect(page.column("stock")).toHaveText(["500", "80", "35", "אזל"]);
    });
  });

  test("deletes a row and updates the totals", async ({ tablePage: page }) => {
    await page.deleteRow(7);
    await expect(page.row(7)).toHaveCount(0);
    await expect(page.rows).toHaveCount(7);
    await expect(page.stockTotal).toHaveText("372");
  });
});
