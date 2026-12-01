import { expect, test } from "../../support/fixtures";
import { fmt, text } from "../../support/text";
import type { UsersFixture } from "../../support/types";
import usersJson from "../../test-data/users.json";

const users: UsersFixture = usersJson;

test.describe("Login", () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  test("logs in with valid credentials and can log out", async ({ loginPage: page }) => {
    await page.login(users.admin);

    await expect(page.message).toHaveText(text.login.welcome);
    await expect(page.message).toContainClass("success-msg");
    await expect(page.form).toBeHidden();
    await expect(page.logout).toBeVisible();
    await page.logout.click();

    await expect(page.message).toHaveText(text.login.loggedOut);
    await expect(page.form).toBeVisible();
    await expect(page.username).toHaveValue("");
  });

  test("submits with the Enter key", async ({ loginPage: page }) => {
    await page.login(users.admin, "enter");
    await expect(page.message).toHaveText(text.login.welcome);
  });

  test("trims spaces around the username", async ({ loginPage: page }) => {
    await page.login({ ...users.admin, username: `  ${users.admin.username}  ` });
    await expect(page.message).toHaveText(text.login.welcome);
  });

  test.describe("validation", () => {
    const blanks = [
      { title: "both fields empty", creds: { username: "", password: "" } },
      { title: "password empty", creds: { username: "admin", password: "" } },
      { title: "username empty", creds: { username: "", password: "1234" } },
    ];

    for (const { title, creds } of blanks) {
      test(`requires all fields: ${title}`, async ({ loginPage: page }) => {
        await page.login(creds);
        await expect(page.message).toHaveText(text.login.missingFields);
        await expect(page.message).toContainClass("error-msg");
      });
    }

    test("rejects a wrong password with attempt 1 of 3", async ({ loginPage: page }) => {
      await page.login(users.wrongPassword);
      await expect(page.message).toHaveText(fmt(text.login.wrongCredentials, { n: 1 }));
    });
  });

  test.describe("account lockout", () => {
    test("counts failed attempts and locks after the third", async ({ loginPage: page }) => {
      for (const attempt of [1, 2]) {
        await page.login(users.unknownUser);
        await expect(page.message).toHaveText(fmt(text.login.wrongCredentials, { n: attempt }));
      }

      await page.login(users.unknownUser);
      await expect(page.message).toHaveText(text.login.locked);
      await expect(page.submit).toBeDisabled();
    });

    test("rejects even valid credentials once locked", async ({ loginPage: page }) => {
      for (let i = 0; i < 3; i++) await page.login(users.wrongPassword);
      await expect(page.message).toHaveText(text.login.locked);

      // Enter bypasses the disabled button, so this proves the lock is enforced in logic too.
      await page.login(users.admin, "enter");
      await expect(page.message).toHaveText(text.login.locked);
    });

    test("resets the failure counter after a successful login", async ({ loginPage: page }) => {
      for (let i = 0; i < 2; i++) await page.login(users.wrongPassword);
      await page.login(users.admin);
      await page.logout.click();

      await page.login(users.wrongPassword);
      await expect(page.message).toHaveText(fmt(text.login.wrongCredentials, { n: 1 }));
    });
  });
});
