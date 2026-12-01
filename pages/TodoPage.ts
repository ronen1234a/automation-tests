import type { Locator } from "@playwright/test";
import { BasePage } from "./BasePage";

export class TodoPage extends BasePage {
  protected readonly rootTestId = "section-todo";

  readonly input = this.el("todo-input");
  readonly addButton = this.el("todo-add");
  readonly error = this.el("todo-error");
  readonly items = this.root.getByTestId("todo-item");
  readonly emptyState = this.el("todo-empty");
  readonly total = this.el("todo-count");
  readonly doneCount = this.el("todo-done-count");
  readonly clearAll = this.el("todo-clear");

  /** Locate a row by its visible text: resilient to re-render and reordering. */
  item(text: string): Locator {
    return this.items.filter({
      has: this.page.getByTestId("todo-text").getByText(text, { exact: true }),
    });
  }

  async add(text: string, via: "button" | "enter" = "button"): Promise<void> {
    await this.input.fill(text);
    if (via === "enter") await this.input.press("Enter");
    else await this.addButton.click();
  }

  async addMany(texts: string[]): Promise<void> {
    for (const t of texts) await this.add(t, "enter");
  }

  async toggle(text: string): Promise<void> {
    await this.item(text).getByTestId("todo-check").click();
  }

  async remove(text: string): Promise<void> {
    await this.item(text).getByTestId("todo-delete").click();
  }
}
