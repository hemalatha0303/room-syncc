import { createStore } from "@/lib/store";
import {
  seedRooms,
  seedUsers,
  type Booking,
  type DemoUser,
  type Room,
} from "@/lib/data";

export const rooms = createStore<Room[]>("rooms", () => seedRooms);
export const users = createStore<DemoUser[]>("users", () => seedUsers);
export const bookings = createStore<Booking[]>("bookings", () => []);

// Save the starting data on the first visit, so it is kept between visits.
for (const store of [rooms, users, bookings]) {
  store.set((current) => current);
}

export function findUser(username: string, password: string) {
  const name = username.trim().toLowerCase();
  return users.get().find((u) => u.username === name && u.password === password);
}
