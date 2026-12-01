import { env } from "../../support/env";
import { expect, test } from "../../support/fixtures";
import type { Post } from "../../support/types";

/**
 * Pure API tests with the `request` fixture (no browser is launched): fast checks
 * of the backend contract the page depends on. If these fail, UI failures are expected too.
 */
test.describe("JSONPlaceholder API contract", () => {
  const api = env.apiBaseUrl;

  test("GET /posts?_limit=10 returns 10 well-formed posts", async ({ request }) => {
    const response = await request.get(`${api}/posts`, { params: { _limit: 10 } });

    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("application/json");

    const body: Post[] = await response.json();
    expect(body).toHaveLength(10);
    for (const post of body) {
      expect(Object.keys(post).sort()).toEqual(["body", "id", "title", "userId"]);
      expect(post.title).toEqual(expect.any(String));
      expect(post.title).not.toBe("");
    }
  });

  test("GET /posts/:id returns the requested post", async ({ request }) => {
    const response = await request.get(`${api}/posts/1`);
    expect(response.ok()).toBeTruthy();
    expect(await response.json()).toMatchObject({ id: 1, userId: 1 });
  });

  test("GET /posts/:id returns 404 for an unknown id", async ({ request }) => {
    // The request fixture never throws on HTTP errors, so expected error codes are easy to assert.
    const response = await request.get(`${api}/posts/99999`);
    expect(response.status()).toBe(404);
  });

  test("POST /posts echoes the payload with a new id", async ({ request }) => {
    const payload = { title: "Playwright", body: "contract test", userId: 1 };
    const response = await request.post(`${api}/posts`, { data: payload });

    expect(response.status()).toBe(201);
    const body: Post = await response.json();
    expect(body).toMatchObject(payload);
    expect(body.id).toEqual(expect.any(Number));
  });
});
