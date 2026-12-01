import { BasePage } from "./BasePage";

export class AsyncPage extends BasePage {
  protected readonly rootTestId = "section-async";

  readonly loadButton = this.el("load-btn");
  readonly loader = this.el("loader");
  readonly loadedData = this.el("loaded-data");
  readonly loadedItems = this.root.getByTestId("loaded-item");

  readonly delayedButton = this.el("delayed-btn");
  readonly delayedContainer = this.el("delayed-container");
  readonly delayedElement = this.el("delayed-element");

  readonly randomButton = this.el("random-btn");
  readonly randomResult = this.el("random-result");

  readonly progressButton = this.el("progress-btn");
  readonly progressBar = this.el("progress-bar");
  readonly progressValue = this.el("progress-value");
  readonly progressDone = this.el("progress-done");

  readonly enableLaterTrigger = this.el("enable-later-trigger");
  readonly enableLaterTarget = this.el("enable-later-target");
}
