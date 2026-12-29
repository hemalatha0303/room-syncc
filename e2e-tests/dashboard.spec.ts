import { test, expect, type Page } from "@playwright/test";

async function signInAs(page: Page, username: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
}

test("the dashboard lists every room with its details and status [R2.1]", async ({
  page,
}) => {
  await signInAs(page, "alice", "alice123");
  await expect(page.getByText("Maple", { exact: true })).toBeVisible();
  await expect(page.getByText("Pine", { exact: true })).toBeVisible();
  await expect(page.getByText("Capacity: 4")).toBeVisible();
  await expect(page.getByText("Floor 1, East Wing")).toBeVisible();
  await expect(page.getByText("Whiteboard").first()).toBeVisible();
  await expect(page.getByText("Available now").first()).toBeVisible();
});

test("picking a date shows the booked slots for that date [R2.2]", async ({
  page,
}) => {
  await signInAs(page, "alice", "alice123");
  await page.evaluate(() => {
    localStorage.setItem(
      "app:bookings",
      JSON.stringify([
        {
          id: "b-test-1",
          roomId: "r1",
          username: "bob",
          date: "2030-01-07",
          start: "09:00",
          end: "10:00",
          title: "Design review",
        },
      ]),
    );
  });
  await page.reload();
  await page.getByLabel("Date").fill("2030-01-07");
  await expect(page.getByText("09:00–10:00")).toBeVisible();
  await expect(page.getByText("Design review")).toBeVisible();
});

test("with no rooms the dashboard shows an empty state [R2.3]", async ({
  page,
}) => {
  await signInAs(page, "alice", "alice123");
  await page.evaluate(() => localStorage.setItem("app:rooms", "[]"));
  await page.reload();
  await expect(page.getByText("No meeting rooms yet")).toBeVisible();
  await expect(
    page.getByText("Rooms added by an admin will appear here."),
  ).toBeVisible();
});

test("an inactive room shows its status as Inactive [R2.4]", async ({ page }) => {
  await signInAs(page, "alice", "alice123");
  await expect(page.getByText("Willow", { exact: true })).toBeVisible();
  await expect(page.getByText("Inactive", { exact: true })).toBeVisible();
});
