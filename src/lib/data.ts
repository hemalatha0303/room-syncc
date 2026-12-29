export type Role = "admin" | "employee";

export interface Room {
  id: string;
  name: string;
  capacity: number;
  location: string;
  facilities: string[];
  active: boolean;
}

export interface DemoUser {
  username: string;
  password: string;
  name: string;
  role: Role;
}

export interface Booking {
  id: string;
  roomId: string;
  username: string;
  date: string;
  start: string;
  end: string;
  title: string;
}

export const seedRooms: Room[] = [
  {
    id: "r1",
    name: "Maple",
    capacity: 4,
    location: "Floor 1, East Wing",
    facilities: ["Whiteboard", "Video screen"],
    active: true,
  },
  {
    id: "r2",
    name: "Oak",
    capacity: 8,
    location: "Floor 1, West Wing",
    facilities: ["Projector", "Video conferencing", "Whiteboard"],
    active: true,
  },
  {
    id: "r3",
    name: "Birch",
    capacity: 12,
    location: "Floor 2, Main Hall",
    facilities: ["Projector", "Video conferencing", "Speakerphone"],
    active: true,
  },
  {
    id: "r4",
    name: "Cedar",
    capacity: 6,
    location: "Floor 2, East Wing",
    facilities: ["Whiteboard", "TV screen"],
    active: true,
  },
  {
    id: "r5",
    name: "Pine",
    capacity: 20,
    location: "Ground Floor, Conference Hall",
    facilities: ["Projector", "Microphone", "Video conferencing"],
    active: true,
  },
  {
    id: "r6",
    name: "Willow",
    capacity: 2,
    location: "Floor 3, Quiet Corner",
    facilities: ["Phone booth", "Whiteboard"],
    active: false,
  },
];

export const seedUsers: DemoUser[] = [
  { username: "admin", password: "admin123", name: "Admin User", role: "admin" },
  { username: "alice", password: "alice123", name: "Alice Morgan", role: "employee" },
  { username: "bob", password: "bob123", name: "Bob Chen", role: "employee" },
];
