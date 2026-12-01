import { expect, test } from "../../support/fixtures";

test.describe("iframe and links", () => {
  test.beforeEach(async ({ iframePage }) => {
    await iframePage.open();
  });

  test("interacts with elements inside a same-origin iframe", async ({ iframePage: page }) => {
    await page.frame.getByTestId("iframe-input").fill("from Playwright");
    await page.frame.getByTestId("iframe-btn").click();
    await expect(page.frame.getByTestId("iframe-result")).toHaveText("נשלח: from Playwright");
  });

  test("opens the external link in a new tab", async ({ context, iframePage: page }) => {
    await expect(page.newTabLink).toHaveAttribute("target", "_blank");
    await expect(page.newTabLink).toHaveAttribute("href", "https://example.com");

    // Playwright drives multiple tabs, so follow the link for real.
    // The external site is stubbed: we test our link, not example.com's uptime.
    await context.route("https://example.com/**", (route) =>
      route.fulfill({ contentType: "text/html", body: "<title>stubbed external</title>" }),
    );
    const popupPromise = context.waitForEvent("page");
    await page.newTabLink.click();
    const popup = await popupPromise;

    await expect(popup).toHaveURL("https://example.com/");
    await expect(popup).toHaveTitle("stubbed external");
    await expect(page.page).toHaveURL(/automation-practice/); // original tab stays put
  });

  test("jumps to the table via an in-page anchor", async ({ page, iframePage }) => {
    await iframePage.anchorLink.click();
    await expect(page).toHaveURL(/#table$/);
    await expect(page.getByTestId("section-table")).toBeInViewport();
  });
});
