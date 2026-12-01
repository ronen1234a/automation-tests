import type { Credentials } from "../support/types";
import { BasePage } from "./BasePage";

export class LoginPage extends BasePage {
  protected readonly rootTestId = "section-login";

  readonly form = this.el("login-form");
  readonly username = this.el("login-username");
  readonly password = this.el("login-password");
  readonly submit = this.el("login-btn");
  readonly message = this.el("login-message");
  readonly logout = this.el("logout-btn");

  /** Fill only non-empty values so blank-field scenarios reuse the same action. */
  async login({ username, password }: Credentials, submitWith: "click" | "enter" = "click"): Promise<void> {
    if (username) await this.username.fill(username);
    if (password) await this.password.fill(password);
    if (submitWith === "enter") await this.password.press("Enter");
    else await this.submit.click();
  }
}
