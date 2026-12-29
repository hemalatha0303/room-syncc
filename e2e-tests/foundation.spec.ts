import { test, expect, type Page } from "@playwright/test";

async function signInAs(page: Page, username: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

test("a valid demo sign-in opens the dashboard with the name in the header [R1.1]", async ({
  page,
}) => {
  await signInAs(page, "alice", "alice123");
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await expect(page.getByText("Alice Morgan").first()).toBeVisible();
});

test("a wrong password shows an error and stays on the login page [R1.2]", async ({
  page,
}) => {
  await signInAs(page, "alice", "wrong-password");
  await expect(page.getByRole("alert")).toHaveText("Invalid username or password");
  await expect(page).toHaveURL("/login");
});

test("logging out ends the session and shows the login page [R1.3]", async ({
  page,
}) => {
  await signInAs(page, "bob", "bob123");
  await expect(page).toHaveURL("/");
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL("/login");
  await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
});

test("protected pages redirect to login when no one is signed in [R1.4]", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page).toHaveURL("/login");
  await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
});

test("the app starts with at least six rooms and three demo accounts [R6.1]", async ({
  page,
}) => {
  await page.goto("/login");
  const counts = await page.evaluate(() => ({
    rooms: (JSON.parse(localStorage.getItem("app:rooms") ?? "[]") as unknown[]).length,
    users: (JSON.parse(localStorage.getItem("app:users") ?? "[]") as unknown[]).length,
  }));
  expect(counts.rooms).toBeGreaterThanOrEqual(6);
  expect(counts.users).toBe(3);
});

test("rooms and bookings are kept after a reload [R6.2]", async ({ page }) => {
  await page.goto("/login");
  const before = await page.evaluate(() => ({
    rooms: localStorage.getItem("app:rooms"),
    bookings: localStorage.getItem("app:bookings"),
  }));
  expect(before.rooms).not.toBeNull();
  await page.reload();
  const after = await page.evaluate(() => ({
    rooms: localStorage.getItem("app:rooms"),
    bookings: localStorage.getItem("app:bookings"),
  }));
  expect(after).toEqual(before);
});
