import { expect, test } from "../../support/fixtures";
import { text } from "../../support/text";

test.describe("To-Do list", () => {
  const tasks = ["Write test plan", "Automate smoke suite", "Review flaky tests"];

  test.beforeEach(async ({ todoPage }) => {
    await todoPage.open();
  });

  test("shows the empty state initially", async ({ todoPage: page }) => {
    await expect(page.emptyState).toBeVisible();
    await expect(page.items).toHaveCount(0);
    await expect(page.total).toHaveText("0");
  });

  test("adds tasks via button and Enter, then clears the input", async ({ todoPage: page }) => {
    await page.add(tasks[0], "button");
    await page.add(tasks[1], "enter");

    await expect(page.items).toHaveCount(2);
    await expect(page.input).toHaveValue("");
    await expect(page.emptyState).toBeHidden();
    await expect(page.total).toHaveText("2");
  });

  test("rejects empty and whitespace-only tasks", async ({ todoPage: page }) => {
    await page.addButton.click();
    await expect(page.error).toHaveText(text.todo.emptyError);

    await page.add("   ");
    await expect(page.error).toHaveText(text.todo.emptyError);
    await expect(page.items).toHaveCount(0);
  });

  test("rejects duplicate tasks", async ({ todoPage: page }) => {
    await page.add(tasks[0]);
    await page.add(tasks[0]);
    await expect(page.error).toHaveText(text.todo.duplicateError);
    await expect(page.items).toHaveCount(1);
  });

  test("marks a task done and undone, updating the counters", async ({ todoPage: page }) => {
    await page.addMany(tasks);
    await page.toggle(tasks[1]);

    await expect(page.item(tasks[1])).toContainClass("done");
    await expect(page.doneCount).toHaveText("1");

    await page.toggle(tasks[1]);
    await expect(page.item(tasks[1])).not.toContainClass("done");
    await expect(page.doneCount).toHaveText("0");
  });

  test("deletes a single task and keeps the others", async ({ todoPage: page }) => {
    await page.addMany(tasks);
    await page.remove(tasks[0]);

    await expect(page.items).toHaveCount(2);
    await expect(page.item(tasks[0])).toHaveCount(0);
    await expect(page.total).toHaveText("2");
  });

  test("'delete all' empties the list", async ({ todoPage: page }) => {
    await page.addMany(tasks);
    await page.toggle(tasks[0]);
    await page.clearAll.click();

    await expect(page.items).toHaveCount(0);
    await expect(page.total).toHaveText("0");
    await expect(page.doneCount).toHaveText("0");
    await expect(page.emptyState).toBeVisible();
  });
});
