import { test, expect, type Page } from "@playwright/test";

async function signInAs(page: Page, username: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("button", { name: "Log out" })).toBeVisible();
}

async function logOut(page: Page) {
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
}

async function bookRoom(
  page: Page,
  fields: { room: string; date: string; start: string; end: string; title: string },
) {
  await page.goto("/book");
  await page.getByLabel("Room").selectOption(fields.room);
  await page.getByLabel("Date").fill(fields.date);
  await page.getByLabel("Start time").fill(fields.start);
  await page.getByLabel("End time").fill(fields.end);
  await page.getByLabel("Meeting title").fill(fields.title);
  await page.getByRole("button", { name: "Book room" }).click();
  await expect(page.getByRole("status")).toBeVisible();
}

test("only my bookings are listed, sorted by date and start [R4.1]", async ({ page }) => {
  await signInAs(page, "bob", "bob123");
  await bookRoom(page, { room: "r3", date: "2030-01-07", start: "09:00", end: "10:00", title: "Bob planning" });
  await logOut(page);

  await signInAs(page, "alice", "alice123");
  await bookRoom(page, { room: "r2", date: "2030-01-08", start: "10:00", end: "11:00", title: "Later sync" });
  await bookRoom(page, { room: "r1", date: "2030-01-07", start: "14:00", end: "15:00", title: "Afternoon call" });
  await page.goto("/bookings");

  const items = page.getByRole("heading", { level: 2 });
  await expect(items).toHaveCount(2);
  await expect(items.nth(0)).toHaveText("Afternoon call");
  await expect(items.nth(1)).toHaveText("Later sync");
  await expect(page.getByText("Bob planning")).toHaveCount(0);
});

test("a booking is removed after confirming cancel [R4.2]", async ({ page }) => {
  await signInAs(page, "alice", "alice123");
  await bookRoom(page, { room: "r2", date: "2030-01-07", start: "10:00", end: "11:00", title: "Team sync" });
  await page.goto("/bookings");
  await expect(page.getByRole("heading", { name: "Team sync" })).toBeVisible();

  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(page.getByRole("alertdialog")).toBeVisible();
  await page.getByRole("button", { name: "Cancel booking" }).click();

  await expect(page.getByRole("heading", { name: "Team sync" })).toHaveCount(0);
  await expect(page.getByText("No bookings yet")).toBeVisible();
});

test("an empty list shows an empty state [R4.3]", async ({ page }) => {
  await signInAs(page, "alice", "alice123");
  await page.goto("/bookings");
  await expect(page.getByText("No bookings yet")).toBeVisible();
  await expect(page.getByRole("button", { name: "Cancel", exact: true })).toHaveCount(0);
});

test("a booking whose start has passed is marked Past without Cancel [R4.4]", async ({ page }) => {
  await signInAs(page, "alice", "alice123");
  await page.evaluate(() => {
    localStorage.setItem(
      "app:bookings",
      JSON.stringify([
        { id: "old1", roomId: "r1", username: "alice", date: "2020-01-06", start: "10:00", end: "11:00", title: "Old review" },
      ]),
    );
  });
  await page.goto("/bookings");
  await expect(page.getByRole("heading", { name: "Old review" })).toBeVisible();
  await expect(page.getByText("Past", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Cancel", exact: true })).toHaveCount(0);
});
