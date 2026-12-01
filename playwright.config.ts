import { defineConfig, devices } from "@playwright/test";
import { env } from "./support/env";

const API_SPECS = /06-network[\\/]api-contract\.spec\.ts/;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // Retries absorb rare network hiccups in CI only; locally we want to see flakiness.
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 1,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : [["list"], ["html", { open: "on-failure" }]],
  expect: { timeout: 8_000 },

  use: {
    baseURL: env.baseUrl,
    viewport: { width: 1366, height: 900 },
    testIdAttribute: "data-testid",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },

  projects: [
    // Pure API contract tests need no browser, so they run once instead of once per browser.
    { name: "api", testMatch: API_SPECS },
    { name: "chromium", testIgnore: API_SPECS, use: { ...devices["Desktop Chrome"], viewport: { width: 1366, height: 900 } } },
    { name: "firefox", testIgnore: API_SPECS, use: { ...devices["Desktop Firefox"], viewport: { width: 1366, height: 900 } } },
    { name: "webkit", testIgnore: API_SPECS, use: { ...devices["Desktop Safari"], viewport: { width: 1366, height: 900 } } },
  ],
});
