import { expect } from "@playwright/test";
import { BasePage } from "./BasePage";

/** Native browser dialogs: alert / confirm / prompt (section 10). */
export class AlertsPage extends BasePage {
  protected readonly rootTestId = "section-alerts";

  readonly alertButton = this.el("alert-btn");
  readonly confirmButton = this.el("confirm-btn");
  readonly promptButton = this.el("prompt-btn");
  readonly result = this.el("alert-result");
}

/** Custom in-page modal (section 13). The overlay lives outside the section, so it is looked up globally. */
export class ModalPage extends BasePage {
  protected readonly rootTestId = "section-modal";

  readonly openButton = this.el("open-modal");
  readonly result = this.el("modal-result");
  readonly overlay = this.page.getByTestId("modal-overlay");
  readonly dialog = this.page.getByTestId("modal");
  readonly title = this.page.getByTestId("modal-title");
  readonly noteInput = this.page.getByTestId("modal-input");
  readonly confirmButton = this.page.getByTestId("modal-confirm");
  readonly cancelButton = this.page.getByTestId("modal-cancel");
  readonly closeButton = this.page.getByTestId("modal-close");

  async openModal(): Promise<void> {
    await this.openButton.click();
    // Sync point before interacting with the modal, not an assertion under test.
    await expect(this.dialog).toBeVisible();
  }
}
