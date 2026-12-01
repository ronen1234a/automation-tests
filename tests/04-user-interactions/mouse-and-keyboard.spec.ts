import { expect, test } from "../../support/fixtures";

test.describe("Hover", () => {
  test.beforeEach(async ({ hoverPage }) => {
    await hoverPage.open();
  });

  test("reveals the menu on hover and hides it when the mouse leaves", async ({ hoverPage: page }) => {
    // Playwright moves a real mouse pointer, so mouseover/mouseleave fire naturally.
    await expect(page.menu).toBeHidden();
    await page.box.hover();
    await expect(page.menu).toBeVisible();
    await page.moveMouseAway();
    await expect(page.menu).toBeHidden();
  });

  test("selects an item from the hover menu", async ({ hoverPage: page }) => {
    await page.box.hover();
    await page.link(2).click();
    await expect(page.result).toHaveText("נבחר: הגדרות");
  });

  test("exposes the tooltip text through the title attribute", async ({ hoverPage: page }) => {
    await expect(page.tooltipTarget).toHaveAttribute("title", "אני tooltip!");
  });
});

test.describe("Drag and drop", () => {
  test.beforeEach(async ({ dragDropPage }) => {
    await dragDropPage.open();
  });

  test("moves one item into the target zone", async ({ dragDropPage: page }) => {
    await page.dragToTarget(2);
    await expect(page.targetZone.getByTestId("drag-item-2")).toHaveCount(1);
    await expect(page.sourceZone.getByTestId("drag-item-2")).toHaveCount(0);
    await expect(page.count).toHaveText("1");
  });

  test("moves all items and counts them", async ({ dragDropPage: page }) => {
    await page.dragToTarget(1);
    await page.dragToTarget(2);
    await page.dragToTarget(3);
    await expect(page.targetZone.locator("> *")).toHaveCount(3);
    await expect(page.sourceZone.locator("> *")).toHaveCount(0);
    await expect(page.count).toHaveText("3");
  });

  test("can move an item back to the source zone", async ({ dragDropPage: page }) => {
    await page.dragToTarget(1);
    await expect(page.count).toHaveText("1");
    await page.dragToSource(1);
    await expect(page.count).toHaveText("0");
  });
});

test.describe("Keyboard", () => {
  test.beforeEach(async ({ keyboardPage }) => {
    await keyboardPage.open();
  });

  test("reports Enter together with the typed text", async ({ keyboardPage: page }) => {
    await page.input.pressSequentially("hello");
    await page.input.press("Enter");
    await expect(page.lastKey).toHaveText("Enter");
    await expect(page.enterResult).toHaveText("נלחץ Enter עם הטקסט: hello");
  });

  test("names the Space key explicitly", async ({ keyboardPage: page }) => {
    await page.input.press("Space");
    await expect(page.lastKey).toHaveText("Space");
  });

  const combos = [
    { keys: "Control+a", expected: "Ctrl+A" },
    { keys: "Alt+x", expected: "Alt+X" },
    { keys: "Escape", expected: "Escape" },
    { keys: "ArrowDown", expected: "ArrowDown" },
  ];

  for (const { keys, expected } of combos) {
    test(`detects ${expected}`, async ({ keyboardPage: page }) => {
      await page.input.press(keys);
      await expect(page.combo).toHaveText(expected);
    });
  }
});
