import { useState } from "react";
import { CalendarX, Clock, MapPin, Trash2 } from "lucide-react";

import { EmptyState } from "@/components/states/EmptyState";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useUser } from "@/lib/auth";
import type { Booking } from "@/lib/data";
import { bookings, rooms } from "@/lib/storage";

function hasStarted(booking: Booking): boolean {
  return new Date(`${booking.date}T${booking.start}`) <= new Date();
}

export default function MyBookings() {
  const user = useUser();
  const allBookings = bookings.use();
  const allRooms = rooms.use();
  const [pending, setPending] = useState<Booking | null>(null);

  const mine = allBookings
    .filter((b) => b.username === user?.username)
    .sort((a, b) =>
      a.date === b.date ? a.start.localeCompare(b.start) : a.date.localeCompare(b.date),
    );

  const cancel = () => {
    if (!pending) return;
    const id = pending.id;
    bookings.set((list) => list.filter((b) => b.id !== id));
    setPending(null);
  };

  return (
    <PageContainer>
      <PageHeader
        title="My bookings"
        description="Your meeting room bookings. Past bookings cannot be cancelled."
      />

      {mine.length === 0 ? (
        <EmptyState
          icon={CalendarX}
          title="No bookings yet"
          description="Book a room and it will appear here."
        />
      ) : (
        <ul className="grid gap-4">
          {mine.map((booking) => {
            const past = hasStarted(booking);
            const roomName = allRooms.find((r) => r.id === booking.roomId)?.name ?? "Unknown room";
            return (
              <li key={booking.id}>
                <Card>
                  <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-semibold">{booking.title}</h2>
                        <Badge variant={past ? "secondary" : "default"}>
                          {past ? "Past" : "Upcoming"}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <Clock className="size-4" />
                          {booking.date}, {booking.start}–{booking.end}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <MapPin className="size-4" />
                          {roomName}
                        </span>
                      </div>
                    </div>
                    {!past && (
                      <Button variant="outline" onClick={() => setPending(booking)}>
                        <Trash2 className="size-4" />
                        Cancel
                      </Button>
                    )}
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ul>
      )}

      <AlertDialog
        open={pending !== null}
        onOpenChange={(open) => !open && setPending(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this booking?</AlertDialogTitle>
            <AlertDialogDescription>
              {pending?.title} on {pending?.date}, {pending?.start}–{pending?.end} will be removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep booking</AlertDialogCancel>
            <AlertDialogAction onClick={cancel}>Cancel booking</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PageContainer>
  );
}
