import { BasePage } from "./BasePage";

export class ApiPage extends BasePage {
  protected readonly rootTestId = "section-api";

  readonly getAllButton = this.el("api-get");
  readonly postIdInput = this.el("api-post-id");
  readonly getOneButton = this.el("api-get-one");
  readonly createButton = this.el("api-post");
  readonly status = this.el("api-status");
  readonly items = this.root.getByTestId("api-item");

  async getPostById(id: number | string): Promise<void> {
    await this.postIdInput.fill(String(id));
    await this.getOneButton.click();
  }
}
