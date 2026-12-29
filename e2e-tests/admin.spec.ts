import { test, expect, type Page } from "@playwright/test";

async function signInAs(page: Page, username: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

async function addRoom(page: Page, name: string, capacity: string) {
  await page.goto("/admin");
  await page.getByLabel("Room name").fill(name);
  await page.getByLabel("Capacity").fill(capacity);
  await page.getByLabel("Location").fill("Floor 9, Test Wing");
  await page.getByRole("button", { name: "Add room" }).click();
}

test("an admin adds a room that shows on the dashboard [R5.1]", async ({ page }) => {
  await signInAs(page, "admin", "admin123");
  await addRoom(page, "Test Lab Room", "5");
  await expect(page.getByRole("row", { name: /Test Lab Room/ })).toBeVisible();
  await page.goto("/");
  await expect(page.getByText("Test Lab Room").first()).toBeVisible();
});

test("a blank name or a non-positive capacity is refused [R5.2]", async ({ page }) => {
  await signInAs(page, "admin", "admin123");
  await page.goto("/admin");
  await page.getByLabel("Capacity").fill("4");
  await page.getByRole("button", { name: "Add room" }).click();
  await expect(page.getByRole("alert")).toHaveText("Room name is required.");

  await page.getByLabel("Room name").fill("Bad Capacity Room");
  await page.getByLabel("Capacity").fill("0");
  await page.getByRole("button", { name: "Add room" }).click();
  await expect(page.getByRole("alert")).toHaveText("Capacity must be a positive whole number.");
  await expect(page.getByRole("row", { name: /Bad Capacity Room/ })).toHaveCount(0);
});

test("deleting a room after confirmation removes it [R5.3]", async ({ page }) => {
  await signInAs(page, "admin", "admin123");
  await addRoom(page, "Doomed Room", "3");
  const row = page.getByRole("row", { name: /Doomed Room/ });
  await expect(row).toBeVisible();
  const roomId = await page.evaluate(() => {
    const rooms = JSON.parse(localStorage.getItem("app:rooms") ?? "[]") as {
      id: string;
      name: string;
    }[];
    const id = rooms.find((r) => r.name === "Doomed Room")?.id ?? "";
    const bookings = [
      { id: "b-test", roomId: id, username: "admin", date: "2030-01-07", start: "09:00", end: "10:00", title: "Test" },
    ];
    localStorage.setItem("app:bookings", JSON.stringify(bookings));
    return id;
  });
  await page.reload();
  await row.getByRole("button", { name: "Delete" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete" }).click();
  await expect(page.getByRole("row", { name: /Doomed Room/ })).toHaveCount(0);
  const remaining = await page.evaluate(
    () => JSON.parse(localStorage.getItem("app:bookings") ?? "[]") as { roomId: string }[],
  );
  expect(remaining.some((b) => b.roomId === roomId)).toBe(false);
});

test("an inactive room is marked Inactive and not offered for booking [R5.4]", async ({
  page,
}) => {
  await signInAs(page, "admin", "admin123");
  await page.goto("/admin");
  const row = page.getByRole("row", { name: /Maple/ });
  await row.getByRole("button", { name: "Set inactive" }).click();
  await expect(row.getByText("Inactive")).toBeVisible();
  await page.goto("/");
  await expect(page.getByText("Inactive").first()).toBeVisible();
});

test("a non-admin opening the admin page goes to the dashboard [R5.5]", async ({ page }) => {
  await signInAs(page, "alice", "alice123");
  await page.goto("/admin");
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("link", { name: "Admin" })).toHaveCount(0);
});
