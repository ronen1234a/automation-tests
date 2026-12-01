import type { Request, Route } from "@playwright/test";
import { env } from "../../support/env";
import { expect, test } from "../../support/fixtures";
import { fmt, text } from "../../support/text";
import type { Post } from "../../support/types";
import posts from "../../test-data/posts.json";

/**
 * UI ↔ network tests. Stubbing (page.route + fulfill) isolates the UI
 * from the backend, so we can test edge cases like 404/500 on demand.
 */
const api = env.apiBaseUrl;

/** Matches GET /posts?_limit=10. A predicate avoids glob pitfalls with `?` in URLs. */
const isPostsList = (url: URL) => url.href.startsWith(api) && url.pathname === "/posts" && url.searchParams.get("_limit") === "10";
const isPostsListRequest = (req: Request) => req.method() === "GET" && isPostsList(new URL(req.url()));

test.describe("API section: UI with network control", () => {
  test.beforeEach(async ({ apiPage }) => {
    await apiPage.open();
  });

  test("renders posts from a stubbed response", async ({ page, apiPage }) => {
    await page.route(isPostsList, (route) => route.fulfill({ json: posts }));

    const response = page.waitForResponse((res) => isPostsListRequest(res.request()));
    await apiPage.getAllButton.click();
    await response;

    await expect(apiPage.status).toHaveText(fmt(text.api.loadedMany, { n: posts.length }));
    await expect(apiPage.items).toHaveCount(posts.length);
    await expect(apiPage.items.first()).toHaveText(`${posts[0].id}. ${posts[0].title}`);
  });

  test("shows a loading state while the request is in flight", async ({ page, apiPage }) => {
    // Hold the response until the transient state has been asserted: deterministic, no fixed delay.
    let release!: () => void;
    const released = new Promise<void>((resolve) => (release = resolve));
    await page.route(isPostsList, async (route: Route) => {
      await released;
      await route.fulfill({ json: posts });
    });

    await apiPage.getAllButton.click();
    await expect(apiPage.status).toHaveText("טוען...");

    release();
    await expect(apiPage.status).toContainClass("success-msg");
  });

  test("handles a server error gracefully", async ({ page, apiPage }) => {
    await page.route(isPostsList, (route) => route.fulfill({ status: 500, json: {} }));
    await apiPage.getAllButton.click();

    await expect(apiPage.status).toHaveText(fmt(text.api.httpError, { status: 500 }));
    await expect(apiPage.status).toContainClass("error-msg");
    await expect(apiPage.items).toHaveCount(0);
  });

  test("handles a network failure", async ({ page, apiPage }) => {
    await page.route(isPostsList, (route) => route.abort("failed"));
    await apiPage.getAllButton.click();

    await expect(apiPage.status).toContainClass("error-msg");
    await expect(apiPage.status).toContainText("שגיאה");
  });

  test("requests a single post by id", async ({ page, apiPage }) => {
    const stub: Post = { userId: 1, id: 42, title: "The answer", body: "stub" };
    await page.route(`${api}/posts/42`, (route) => route.fulfill({ json: stub }));

    await apiPage.getPostById(42);
    await expect(apiPage.status).toHaveText(text.api.loadedOne);
    await expect(apiPage.items).toHaveText("42. The answer");
  });

  test("maps a 404 to a friendly message", async ({ page, apiPage }) => {
    await page.route(`${api}/posts/999`, (route) => route.fulfill({ status: 404, json: {} }));
    await apiPage.getPostById(999);
    await expect(apiPage.status).toHaveText(text.api.notFound);
  });

  test("validates the id on the client without calling the API", async ({ page, apiPage }) => {
    const calls: string[] = [];
    await page.route(`${api}/posts/**`, (route) => {
      calls.push(route.request().url());
      return route.abort();
    });

    await apiPage.getPostById("");
    await expect(apiPage.status).toHaveText(text.api.missingId);
    expect(calls).toEqual([]);
  });

  test("sends the expected POST payload", async ({ page, apiPage }) => {
    await page.route(`${api}/posts`, (route) =>
      route.request().method() === "POST" ? route.fulfill({ status: 201, json: { id: 101 } }) : route.fallback(),
    );

    const requestPromise = page.waitForRequest((req) => req.method() === "POST" && req.url() === `${api}/posts`);
    await apiPage.createButton.click();
    const request = await requestPromise;

    // Assert the request contract, not only the UI result.
    expect(await request.headerValue("content-type")).toContain("application/json");
    expect(request.postDataJSON()).toEqual({ title: "פוסט בדיקה", body: "נוצר מדף התרגול", userId: 1 });
    await expect(apiPage.status).toHaveText(fmt(text.api.created, { id: 101 }));
  });

  test("works end-to-end against the real API (observe only, no stub)", async ({ page, apiPage }) => {
    const responsePromise = page.waitForResponse((res) => isPostsListRequest(res.request()));
    await apiPage.getAllButton.click();

    expect((await responsePromise).status()).toBe(200);
    await expect(apiPage.items).toHaveCount(10);
  });
});
