import { BasePage } from "./BasePage";

export class ButtonsPage extends BasePage {
  protected readonly rootTestId = "section-buttons";

  readonly clickButton = this.el("btn-click");
  readonly doubleClickButton = this.el("btn-dblclick");
  readonly rightClickButton = this.el("btn-rightclick");
  readonly result = this.el("btn-result");

  readonly counterValue = this.el("counter-value");
  readonly plus = this.el("counter-plus");
  readonly minus = this.el("counter-minus");
  readonly reset = this.el("counter-reset");

  readonly enableCheckbox = this.el("enable-checkbox");
  readonly disabledButton = this.el("btn-disabled");
  readonly disabledResult = this.el("disabled-result");

  /** Click "+" or "−" n times; negative n decrements. */
  async changeCounterBy(n: number): Promise<void> {
    const button = n >= 0 ? this.plus : this.minus;
    for (let i = 0; i < Math.abs(n); i++) await button.click();
  }
}
