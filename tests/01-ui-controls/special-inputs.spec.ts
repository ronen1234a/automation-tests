import { expect, test } from "../../support/fixtures";

test.describe("Special inputs: date, time, range, color, file", () => {
  test.beforeEach(async ({ specialInputsPage }) => {
    await specialInputsPage.open();
  });

  // `fill` sets date/time/range/color values natively and fires `input` + `change`,
  // so no manual value-setter or event dispatch is needed.
  test("combines date and time into one result", async ({ specialInputsPage: page }) => {
    await page.date.fill("2026-12-31");
    await page.time.fill("09:30");
    await expect(page.dateTimeResult).toHaveText("2026-12-31 09:30");
  });

  test("updates the volume label when the slider moves", async ({ specialInputsPage: page }) => {
    await expect(page.rangeValue).toHaveText("50");
    await page.range.fill("80");
    await expect(page.rangeValue).toHaveText("80");
  });

  test("updates the color label and preview", async ({ specialInputsPage: page }) => {
    await page.color.fill("#16a34a");
    await expect(page.colorValue).toHaveText("#16a34a");
    // Browsers normalise inline colors to rgb(), so compare against that form.
    await expect(page.colorPreview).toHaveCSS("background-color", "rgb(22, 163, 74)");
  });

  test.describe("file upload", () => {
    test("lists a single uploaded file with its size", async ({ specialInputsPage: page }) => {
      await page.upload("notes.txt");
      await expect(page.fileItems).toHaveCount(1);
      await expect(page.fileItems.first()).toContainText("notes.txt");
    });

    test("supports multiple files in one selection", async ({ specialInputsPage: page }) => {
      await page.upload("notes.txt", "report.json");
      await expect(page.fileItems).toHaveCount(2);
      await expect(page.fileItems.nth(1)).toHaveText(/^report\.json \(\d+ bytes\)$/);
    });

    test("accepts an in-memory file without touching disk", async ({ specialInputsPage: page }) => {
      // Generated content keeps the test independent of data files.
      await page.fileInput.setInputFiles({
        name: "generated.csv",
        mimeType: "text/csv",
        buffer: Buffer.from("12345"),
      });
      await expect(page.fileItems).toHaveText("generated.csv (5 bytes)");
    });
  });
});
