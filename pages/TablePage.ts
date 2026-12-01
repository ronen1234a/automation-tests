import type { Locator } from "@playwright/test";
import { BasePage } from "./BasePage";

export type SortColumn = "id" | "product" | "category" | "stock";

export class TablePage extends BasePage {
  protected readonly rootTestId = "section-table";

  readonly search = this.el("table-search");
  readonly rows = this.root.getByTestId("table-row");
  readonly rowCount = this.el("table-count");
  readonly stockTotal = this.el("table-stock-total");
  readonly noResults = this.el("table-no-results");

  header = (column: SortColumn) => this.el(`th-${column}`);
  row = (id: number) => this.root.locator(`[data-testid="table-row"][data-id="${id}"]`);

  /**
   * Every cell of one column, top to bottom. Assert it with
   * `expect(cells).toHaveText([...])`: that retries until order and count match.
   */
  column(column: SortColumn): Locator {
    return this.rows.getByTestId(`cell-${column}`);
  }

  async filter(query: string): Promise<void> {
    await this.search.fill(query);
  }

  async sortBy(column: SortColumn, direction: "asc" | "desc" = "asc"): Promise<void> {
    await this.header(column).click();
    if (direction === "desc") await this.header(column).click();
  }

  async deleteRow(id: number): Promise<void> {
    await this.row(id).getByTestId("row-delete").click();
  }
}
