import { BasePage } from "./BasePage";

export class InputsPage extends BasePage {
  protected readonly rootTestId = "section-inputs";

  readonly textInput = this.el("text-input");
  readonly textEcho = this.el("text-echo");
  readonly passwordInput = this.el("password-input");
  readonly togglePassword = this.el("toggle-password");
  readonly numberInput = this.el("number-input");
  readonly numberError = this.el("number-error");
  readonly textarea = this.el("textarea");
  readonly charCount = this.el("char-count");
  readonly readonlyInput = this.el("readonly-input");
  readonly disabledInput = this.el("disabled-input");
  readonly clearAll = this.el("clear-inputs");
}
