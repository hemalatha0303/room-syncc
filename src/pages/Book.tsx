import { useState, type FormEvent } from "react";
import { CalendarPlus, CheckCircle2 } from "lucide-react";

import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUser } from "@/lib/auth";
import type { Booking, Room } from "@/lib/data";
import { bookings, rooms } from "@/lib/storage";

const OPEN = "08:00";
const CLOSE = "18:00";
const OFFICE_HOURS_ERROR =
  "Bookings are only possible Monday to Friday, from 08:00 to 18:00.";

interface BookingForm {
  roomId: string;
  date: string;
  start: string;
  end: string;
  title: string;
}

const emptyForm: BookingForm = {
  roomId: "",
  date: "",
  start: "",
  end: "",
  title: "",
};

function todayKey(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** The first problem with the booking, or null when it can be saved. */
function checkBooking(
  form: BookingForm,
  allRooms: Room[],
  allBookings: Booking[],
): string | null {
  const room = allRooms.find((r) => r.id === form.roomId);
  if (!room) return "Choose a room.";
  if (!form.date || form.date < todayKey()) {
    return "Choose a date that is today or later.";
  }
  const weekday = new Date(`${form.date}T00:00:00`).getDay();
  if (weekday === 0 || weekday === 6) return OFFICE_HOURS_ERROR;
  if (!form.start || !form.end) return "Choose a start and end time.";
  if (form.start < OPEN || form.end > CLOSE) return OFFICE_HOURS_ERROR;
  if (form.end <= form.start) return "End time must be after start time";
  if (!form.title.trim()) return "Enter a meeting title.";
  if (!room.active) return "This room is not available for booking";
  const clash = allBookings.some(
    (b) =>
      b.roomId === form.roomId &&
      b.date === form.date &&
      b.start < form.end &&
      form.start < b.end,
  );
  if (clash) return "This room is already booked for that time";
  return null;
}

export default function Book() {
  const user = useUser();
  const allRooms = rooms.use();
  const allBookings = bookings.use();
  const [form, setForm] = useState<BookingForm>(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const update = (field: keyof BookingForm, value: string) =>
    setForm((current) => ({ ...current, [field]: value }));

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;
    const problem = checkBooking(form, allRooms, allBookings);
    if (problem) {
      setError(problem);
      setSuccess(null);
      return;
    }
    const room = allRooms.find((r) => r.id === form.roomId);
    bookings.set((list) => [
      ...list,
      {
        id: crypto.randomUUID(),
        roomId: form.roomId,
        username: user.username,
        date: form.date,
        start: form.start,
        end: form.end,
        title: form.title.trim(),
      },
    ]);
    setError(null);
    setSuccess(
      `Booked ${room?.name} on ${form.date}, ${form.start}–${form.end}. You can see it under My Bookings.`,
    );
    setForm((current) => ({ ...emptyForm, roomId: current.roomId }));
  };

  return (
    <PageContainer>
      <PageHeader
        title="Book a room"
        description="Choose a room, a date and a time within office hours."
      />

      <Card className="max-w-2xl">
        <CardContent className="p-6">
          <form onSubmit={onSubmit} noValidate className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="room">Room</Label>
              <select
                id="room"
                value={form.roomId}
                onChange={(e) => update("roomId", e.target.value)}
                className="h-10 w-full rounded-lg border border-[#e7e7ef] bg-[#ecf1f4] px-4 text-sm text-[#0e0e2c] focus-visible:outline-2 focus-visible:outline-[#31439b]"
              >
                <option value="">Choose a room</option>
                {allRooms.map((room) => (
                  <option key={room.id} value={room.id}>
                    {room.name} (capacity {room.capacity})
                    {room.active ? "" : " - inactive"}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="date">Date</Label>
              <Input
                id="date"
                type="date"
                value={form.date}
                min={todayKey()}
                onChange={(e) => update("date", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="start">Start time</Label>
              <Input
                id="start"
                type="time"
                value={form.start}
                min={OPEN}
                max={CLOSE}
                onChange={(e) => update("start", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="end">End time</Label>
              <Input
                id="end"
                type="time"
                value={form.end}
                min={OPEN}
                max={CLOSE}
                onChange={(e) => update("end", e.target.value)}
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="title">Meeting title</Label>
              <Input
                id="title"
                type="text"
                placeholder="e.g. Weekly team sync"
                value={form.title}
                onChange={(e) => update("title", e.target.value)}
              />
            </div>

            {error && (
              <p role="alert" className="text-sm font-medium text-[#ef3733] sm:col-span-2">
                {error}
              </p>
            )}

            {success && (
              <p
                role="status"
                className="flex items-start gap-2 text-sm font-medium text-[#028c83] sm:col-span-2"
              >
                <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                {success}
              </p>
            )}

            <div className="sm:col-span-2">
              <Button type="submit">
                <CalendarPlus className="size-4" />
                Book room
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </PageContainer>
  );
}
