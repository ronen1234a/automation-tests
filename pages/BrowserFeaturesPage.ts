import { BasePage } from "./BasePage";

/** iframe + links (section 19). */
export class IframePage extends BasePage {
  protected readonly rootTestId = "section-iframe";

  readonly iframe = this.el("test-iframe");
  /** Playwright scopes locators into the frame and waits for it to load: no polling helper needed. */
  readonly frame = this.iframe.contentFrame();
  readonly newTabLink = this.el("new-tab-link");
  readonly anchorLink = this.el("anchor-link");
}

/** localStorage + cookies (section 20). */
export class StoragePage extends BasePage {
  protected readonly rootTestId = "section-storage";

  readonly storageKey = "practiceValue";
  readonly cookieName = "practiceCookie";

  readonly input = this.el("storage-input");
  readonly save = this.el("ls-save");
  readonly load = this.el("ls-load");
  readonly clear = this.el("ls-clear");
  readonly result = this.el("ls-result");
  readonly setCookie = this.el("cookie-set");
  readonly readCookies = this.el("cookie-read");
  readonly cookieResult = this.el("cookie-result");

  async saveValue(value: string): Promise<void> {
    await this.input.fill(value);
    await this.save.click();
  }

  /** Read the real storage layer, not the UI message. */
  storedValue(): Promise<string | null> {
    return this.page.evaluate((key) => window.localStorage.getItem(key), this.storageKey);
  }

  /** Seed localStorage before any app script runs (applies to every later navigation too). */
  async seed(value: string): Promise<void> {
    await this.page.addInitScript(([key, v]) => window.localStorage.setItem(key, v), [this.storageKey, value] as const);
  }
}

/** Toast, Shadow DOM and scrollable container (section 22). */
export class MiscPage extends BasePage {
  protected readonly rootTestId = "section-misc";

  readonly toastButton = this.el("toast-btn");
  readonly toast = this.page.getByTestId("toast");
  readonly shadowHost = this.el("shadow-host");
  // Playwright's CSS and test-id locators pierce open shadow roots by default.
  readonly shadowButton = this.shadowHost.getByTestId("shadow-btn");
  readonly shadowResult = this.shadowHost.getByTestId("shadow-result");
  readonly scrollBox = this.el("scroll-box");
  readonly scrollBottomButton = this.el("scroll-bottom-btn");
  readonly result = this.el("misc-result");
}
