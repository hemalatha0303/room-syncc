import { test, expect, type Page } from "@playwright/test";

async function signInAs(page: Page, username: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
}

async function openBookingForm(page: Page) {
  await page.goto("/book");
  await expect(page.getByRole("heading", { name: "Book a room" })).toBeVisible();
}

async function fillBooking(
  page: Page,
  fields: { room?: string; date?: string; start?: string; end?: string; title?: string },
) {
  if (fields.room) await page.getByLabel("Room").selectOption(fields.room);
  if (fields.date) await page.getByLabel("Date").fill(fields.date);
  if (fields.start) await page.getByLabel("Start time").fill(fields.start);
  if (fields.end) await page.getByLabel("End time").fill(fields.end);
  if (fields.title) await page.getByLabel("Meeting title").fill(fields.title);
  await page.getByRole("button", { name: "Book room" }).click();
}

test("a valid booking is saved and confirmed [R3.1]", async ({ page }) => {
  await signInAs(page, "alice", "alice123");
  await openBookingForm(page);
  await fillBooking(page, {
    room: "r2",
    date: "2030-01-07",
    start: "10:00",
    end: "11:00",
    title: "Team sync",
  });
  await expect(page.getByRole("status")).toContainText("Booked Oak on 2030-01-07");
  const saved = await page.evaluate(() => localStorage.getItem("app:bookings"));
  expect(saved).toContain("Team sync");
});

test("an end time not after the start time is refused [R3.2]", async ({ page }) => {
  await signInAs(page, "alice", "alice123");
  await openBookingForm(page);
  await fillBooking(page, {
    room: "r2",
    date: "2030-01-07",
    start: "11:00",
    end: "10:00",
    title: "Team sync",
  });
  await expect(page.getByRole("alert")).toHaveText(
    "End time must be after start time",
  );
});

test("a past date is refused with a date error [R3.3]", async ({ page }) => {
  await signInAs(page, "alice", "alice123");
  await openBookingForm(page);
  await fillBooking(page, {
    room: "r2",
    date: "2020-01-06",
    start: "10:00",
    end: "11:00",
    title: "Team sync",
  });
  await expect(page.getByRole("alert")).toHaveText(
    "Choose a date that is today or later.",
  );
});

test("a weekend date is refused with an office hours error [R3.4]", async ({
  page,
}) => {
  await signInAs(page, "alice", "alice123");
  await openBookingForm(page);
  await fillBooking(page, {
    room: "r2",
    date: "2030-01-05",
    start: "10:00",
    end: "11:00",
    title: "Team sync",
  });
  await expect(page.getByRole("alert")).toHaveText(
    "Bookings are only possible Monday to Friday, from 08:00 to 18:00.",
  );
});

test("an overlapping booking of the same room is refused [R3.5]", async ({
  page,
}) => {
  await signInAs(page, "alice", "alice123");
  await openBookingForm(page);
  await fillBooking(page, {
    room: "r2",
    date: "2030-01-07",
    start: "10:00",
    end: "11:00",
    title: "Team sync",
  });
  await expect(page.getByRole("status")).toBeVisible();
  await fillBooking(page, {
    room: "r2",
    date: "2030-01-07",
    start: "10:30",
    end: "11:30",
    title: "Overlap",
  });
  await expect(page.getByRole("alert")).toHaveText(
    "This room is already booked for that time",
  );
});

test("an inactive room cannot be booked [R3.6]", async ({ page }) => {
  await signInAs(page, "alice", "alice123");
  await openBookingForm(page);
  await fillBooking(page, {
    room: "r6",
    date: "2030-01-07",
    start: "10:00",
    end: "11:00",
    title: "Quiet work",
  });
  await expect(page.getByRole("alert")).toHaveText(
    "This room is not available for booking",
  );
});

test("a blank meeting title is refused [R3.7]", async ({ page }) => {
  await signInAs(page, "alice", "alice123");
  await openBookingForm(page);
  await fillBooking(page, {
    room: "r2",
    date: "2030-01-07",
    start: "10:00",
    end: "11:00",
    title: "   ",
  });
  await expect(page.getByRole("alert")).toHaveText("Enter a meeting title.");
});
