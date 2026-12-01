import { BasePage } from "./BasePage";

export class VisibilityPage extends BasePage {
  protected readonly rootTestId = "section-visibility";

  readonly toggleButton = this.el("toggle-btn");
  readonly toggleBox = this.el("toggle-box");
  readonly removeButton = this.el("remove-btn");
  readonly restoreButton = this.el("restore-btn");
  /** Global lookup on purpose: used to assert the element is gone from the DOM. */
  readonly removableBox = this.page.getByTestId("removable-box");
  readonly displayNone = this.el("display-none");
  readonly visibilityHidden = this.el("visibility-hidden");
  readonly opacityZero = this.el("opacity-zero");
  readonly visibleBox = this.el("visible-box");
}
