import type { Locator, Page } from "@playwright/test";
import { env } from "../support/env";

/**
 * Base for all section page objects.
 * The practice site is a single page split into sections, so each page object
 * models one section (its root test id) and exposes locators + user-level actions.
 * Assertions stay in specs; page objects only locate and act.
 *
 * Locators are lazy: declaring them as fields costs nothing and they re-query
 * the DOM on every use, so they never go stale after a re-render.
 */
export abstract class BasePage {
  protected abstract readonly rootTestId: string;

  constructor(readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.goto(env.practicePath);
  }

  get root(): Locator {
    return this.page.getByTestId(this.rootTestId);
  }

  /** Scoped lookup: protects against duplicate test ids elsewhere on the page. */
  protected el(testId: string): Locator {
    return this.root.getByTestId(testId);
  }
}
