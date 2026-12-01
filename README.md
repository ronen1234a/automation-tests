# Playwright + TypeScript: Automation Practice Suite

E2E suite for <https://qaautomationresume.com/automation-practice.html>, run on Chromium, Firefox and WebKit,
plus browserless API contract tests.

## Run

```bash
npm install
npx playwright install   # browsers, first time only

npm test                 # everything: 3 browsers + API project
npm run test:chromium    # one browser, fastest feedback
npm run test:ui          # interactive UI mode (watch, time-travel, pick locators)
npm run test:headed      # watch the browser while tests run
npm run test:api         # API contract tests only (no browser)
npm run test:network     # API + network-stubbing specs
npm run report           # open the last HTML report
npm run typecheck        # TypeScript check, no run
```

Config values (`BASE_URL`, `PRACTICE_PATH`, `API_BASE_URL`) can be overridden from the environment. See `support/env.ts`.

## Structure

```
tests/                       specs, one folder per topic
  00-smoke/                  page loads, banner, nav anchors resolve
  01-ui-controls/            buttons, text inputs, checkboxes/dropdowns, date/range/color/file
  02-forms/                  login (lockout), product form (data-driven validation)
  03-dynamic-content/        to-do, table (search/sort/delete), async waits, visibility
  04-user-interactions/      dialogs + modal, tabs/accordion, hover/drag/keyboard, autocomplete
  05-browser-features/       iframe + new tab, localStorage/cookies, shadow DOM/toast/scroll
  06-network/                UI with page.route stubs + pure API contract tests (request fixture)
pages/                       page objects, one per page section, exported from pages/index.ts
test-data/                   users, products, posts, expected UI copy, upload files
support/
  fixtures.ts                extends `test` so every page object is injected as a fixture
  clock.ts                   freezeClock(): deterministic fake timers
  env.ts                     public config with env-var overrides
  text.ts                    UI-copy accessor + fmt() template helper
  types.ts                   typed test-data contracts
playwright.config.ts         projects: api, chromium, firefox, webkit
```

## How a spec reads

```ts
import { expect, test } from "../../support/fixtures";

test.beforeEach(async ({ loginPage }) => {
  await loginPage.open();
});

test("submits with the Enter key", async ({ loginPage: page }) => {
  await page.login(users.admin, "enter");
  await expect(page.message).toHaveText(text.login.welcome);
});
```

Page objects arrive as fixtures: there is no `new LoginPage(page)` boilerplate in specs, and each test gets a fresh instance bound to its own isolated browser context.

## Conventions

- Locate by `data-testid` (`getByTestId`) only. Never use CSS classes or Hebrew copy as locators.
- Page objects expose `Locator`s and user-level actions. Assertions stay in specs.
- Only web-first assertions (`await expect(locator)...`), which retry on their own. For computed values use `expect.poll`.
- No `waitForTimeout(ms)`. Wait for state; use `freezeClock()` + `page.clock.runFor(ms)` for timers.
- Stub randomness and the network to keep tests deterministic. Keep one real end-to-end check per feature.
- Expected UI copy lives in `test-data/ui-text.json`, not inline in specs.

## Troubleshooting

`unable to verify the first certificate` in the API tests means something on the machine (often antivirus HTTPS
scanning) re-signs TLS certificates with a root that Node doesn't know. Run with
`NODE_OPTIONS=--use-system-ca` so Node trusts the OS certificate store.
