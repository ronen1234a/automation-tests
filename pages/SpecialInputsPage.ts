import path from "node:path";
import { BasePage } from "./BasePage";

const UPLOADS_DIR = path.join(__dirname, "..", "test-data", "uploads");

export class SpecialInputsPage extends BasePage {
  protected readonly rootTestId = "section-special";

  readonly date = this.el("date-input");
  readonly time = this.el("time-input");
  readonly dateTimeResult = this.el("datetime-result");
  readonly range = this.el("range-input");
  readonly rangeValue = this.el("range-value");
  readonly color = this.el("color-input");
  readonly colorValue = this.el("color-value");
  readonly colorPreview = this.el("color-preview");
  readonly fileInput = this.el("file-input");
  readonly fileItems = this.root.getByTestId("file-item");

  /** Upload files from test-data/uploads by file name. */
  async upload(...fileNames: string[]): Promise<void> {
    await this.fileInput.setInputFiles(fileNames.map((f) => path.join(UPLOADS_DIR, f)));
  }
}
