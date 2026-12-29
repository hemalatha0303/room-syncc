import { useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { Pencil, Power, Trash2 } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useUser } from "@/lib/auth";
import type { Room } from "@/lib/data";
import { bookings, rooms } from "@/lib/storage";

interface RoomForm {
  name: string;
  capacity: string;
  location: string;
  facilities: string;
  active: boolean;
}

const emptyForm: RoomForm = {
  name: "",
  capacity: "",
  location: "",
  facilities: "",
  active: true,
};

export default function Admin() {
  const user = useUser();
  const list = rooms.use();
  const [form, setForm] = useState<RoomForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  if (user?.role !== "admin") return <Navigate to="/" replace />;

  const update = (patch: Partial<RoomForm>) => setForm((f) => ({ ...f, ...patch }));

  const reset = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
  };

  const startEdit = (room: Room) => {
    setEditingId(room.id);
    setError("");
    setForm({
      name: room.name,
      capacity: String(room.capacity),
      location: room.location,
      facilities: room.facilities.join(", "),
      active: room.active,
    });
  };

  const save = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const name = form.name.trim();
    const capacity = Number(form.capacity);
    if (!name) {
      setError("Room name is required.");
      return;
    }
    if (!Number.isInteger(capacity) || capacity < 1) {
      setError("Capacity must be a positive whole number.");
      return;
    }
    const room: Room = {
      id: editingId ?? `r${Date.now().toString(36)}`,
      name,
      capacity,
      location: form.location.trim(),
      facilities: form.facilities
        .split(",")
        .map((f) => f.trim())
        .filter(Boolean),
      active: form.active,
    };
    rooms.set((current) =>
      editingId
        ? current.map((r) => (r.id === editingId ? room : r))
        : [...current, room],
    );
    reset();
  };

  const remove = (id: string) => {
    rooms.set((current) => current.filter((r) => r.id !== id));
    bookings.set((current) => current.filter((b) => b.roomId !== id));
    if (editingId === id) reset();
  };

  const toggleActive = (room: Room) =>
    rooms.set((current) =>
      current.map((r) => (r.id === room.id ? { ...r, active: !r.active } : r)),
    );

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0e0e2c]">Manage rooms</h1>
        <p className="text-sm text-[#4a4a68]">Add, edit, activate or delete meeting rooms.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="text-lg">{editingId ? "Edit room" : "Add a room"}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={save} className="flex flex-col gap-4" noValidate>
              <div className="flex flex-col gap-2">
                <Label htmlFor="room-name">Room name</Label>
                <Input
                  id="room-name"
                  value={form.name}
                  onChange={(e) => update({ name: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="room-capacity">Capacity</Label>
                <Input
                  id="room-capacity"
                  type="number"
                  min={1}
                  value={form.capacity}
                  onChange={(e) => update({ capacity: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="room-location">Location</Label>
                <Input
                  id="room-location"
                  value={form.location}
                  onChange={(e) => update({ location: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="room-facilities">Facilities (comma separated)</Label>
                <Input
                  id="room-facilities"
                  value={form.facilities}
                  onChange={(e) => update({ facilities: e.target.value })}
                />
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="room-active"
                  checked={form.active}
                  onCheckedChange={(checked) => update({ active: checked === true })}
                />
                <Label htmlFor="room-active">Active (can be booked)</Label>
              </div>
              {error && (
                <p role="alert" className="text-sm text-[#ef3733]">
                  {error}
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                <Button type="submit" className="bg-[#31439b] text-white hover:bg-[#283783]">
                  {editingId ? "Save room" : "Add room"}
                </Button>
                {editingId && (
                  <Button type="button" variant="outline" onClick={reset}>
                    Cancel
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Capacity</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {list.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="py-8 text-center text-[#4a4a68]">
                        No rooms yet. Add one with the form.
                      </TableCell>
                    </TableRow>
                  )}
                  {list.map((room) => (
                    <TableRow key={room.id}>
                      <TableCell className="font-medium">{room.name}</TableCell>
                      <TableCell>{room.capacity}</TableCell>
                      <TableCell>{room.location}</TableCell>
                      <TableCell>
                        <Badge variant={room.active ? "default" : "secondary"}>
                          {room.active ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap justify-end gap-2">
                          <Button size="sm" variant="outline" onClick={() => startEdit(room)}>
                            <Pencil className="size-4" />
                            Edit
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => toggleActive(room)}>
                            <Power className="size-4" />
                            {room.active ? "Set inactive" : "Set active"}
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button size="sm" variant="destructive">
                                <Trash2 className="size-4" />
                                Delete
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete {room.name}?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This removes the room and all of its bookings.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => remove(room.id)}>
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
