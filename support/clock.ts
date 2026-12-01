import type { Page } from "@playwright/test";

const START = new Date("2026-01-01T09:00:00Z");

/**
 * Install fake timers and FREEZE time, so only `page.clock.runFor(ms)` moves it.
 *
 * Gotcha: `page.clock.install()` alone fakes the timers but lets time keep flowing
 * in real time (unlike Cypress' cy.clock, which freezes). Then the real milliseconds
 * spent between steps leak into boundary checks like "nothing yet at 4999 ms".
 * Call this before navigating, so the page's own scripts see the fake clock.
 */
export async function freezeClock(page: Page): Promise<void> {
  await page.clock.install({ time: START });
  await page.clock.pauseAt(new Date(START.getTime() + 1_000));
}
