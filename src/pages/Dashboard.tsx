import { useState } from "react";
import { CalendarDays, Clock, DoorOpen, MapPin, Users } from "lucide-react";

import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/states/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Booking, Room } from "@/lib/data";
import { bookings, rooms } from "@/lib/storage";

function todayKey(now: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function timeKey(now: Date): string {
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
}

function bookedNow(roomId: string, all: Booking[], now: Date): boolean {
  const today = todayKey(now);
  const time = timeKey(now);
  return all.some(
    (b) => b.roomId === roomId && b.date === today && b.start <= time && time < b.end,
  );
}

function StatusBadge({ room, isBookedNow }: { room: Room; isBookedNow: boolean }) {
  if (!room.active) return <Badge variant="secondary">Inactive</Badge>;
  if (isBookedNow)
    return (
      <Badge className="bg-[#ef3733] text-white hover:bg-[#ef3733]">Booked now</Badge>
    );
  return <Badge className="bg-[#028c83] text-white hover:bg-[#028c83]">Available now</Badge>;
}

export default function Dashboard() {
  const allRooms = rooms.use();
  const allBookings = bookings.use();
  const now = new Date();
  const [date, setDate] = useState(todayKey(now));

  const slotsFor = (roomId: string) =>
    allBookings
      .filter((b) => b.roomId === roomId && b.date === date)
      .sort((a, b) => a.start.localeCompare(b.start));

  return (
    <PageContainer>
      <PageHeader
        title="Dashboard"
        description="Meeting rooms, their facilities and availability."
        actions={
          <div className="flex items-center gap-2">
            <Label htmlFor="date" className="text-sm text-[#4a4a68]">
              <CalendarDays className="mr-1 inline size-4" />
              Date
            </Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-auto"
            />
          </div>
        }
      />

      {allRooms.length === 0 ? (
        <EmptyState
          icon={DoorOpen}
          title="No meeting rooms yet"
          description="Rooms added by an admin will appear here."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {allRooms.map((room) => {
            const slots = slotsFor(room.id);
            return (
              <Card key={room.id} className="flex flex-col">
                <CardHeader className="flex-row items-start justify-between gap-3 space-y-0">
                  <CardTitle className="text-lg">{room.name}</CardTitle>
                  <StatusBadge room={room} isBookedNow={bookedNow(room.id, allBookings, now)} />
                </CardHeader>
                <CardContent className="flex flex-1 flex-col gap-4">
                  <div className="space-y-2 text-sm text-[#4a4a68]">
                    <p className="flex items-center gap-2">
                      <Users className="size-4" /> Capacity: {room.capacity}
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="size-4" /> {room.location}
                    </p>
                    <p className="flex flex-wrap gap-1.5 pt-1">
                      {room.facilities.map((f) => (
                        <Badge key={f} variant="outline" className="font-normal">
                          {f}
                        </Badge>
                      ))}
                    </p>
                  </div>

                  <div className="mt-auto space-y-2 border-t pt-3">
                    <p className="text-sm font-medium text-[#0e0e2c]">Booked on {date}</p>
                    {!room.active ? (
                      <p className="text-sm text-[#8c8ca1]">This room is not available.</p>
                    ) : slots.length === 0 ? (
                      <p className="text-sm text-[#8c8ca1]">No bookings. Free all day.</p>
                    ) : (
                      <ul className="space-y-1 text-sm">
                        {slots.map((slot) => (
                          <li key={slot.id} className="flex items-center gap-2">
                            <Clock className="size-3.5 text-[#31439b]" />
                            <span className="font-medium">
                              {slot.start}–{slot.end}
                            </span>
                            <span className="truncate text-[#4a4a68]">{slot.title}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </PageContainer>
  );
}
