import { useState, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signIn, useUser } from "@/lib/auth";
import { seedUsers } from "@/lib/data";
import { AlertCircle, LogIn } from "@/lib/icons";
import { findUser } from "@/lib/storage";

export default function Login() {
  const user = useUser();
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  if (user) return <Navigate to="/" replace />;

  const from = (location.state as { from?: string } | null)?.from ?? "/";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = findUser(username, password);
    if (!found) {
      setError("Invalid username or password");
      return;
    }
    signIn({ username: found.username, name: found.name, role: found.role });
    navigate(from, { replace: true });
  }

  return (
    <div className="flex min-h-svh items-center justify-center bg-background px-4 py-10">
      <Card className="w-full max-w-sm">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl">Sign in to RoomSyncc</CardTitle>
          <CardDescription>Book meeting rooms for your team.</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit} noValidate>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {error ? (
              <p role="alert" className="flex items-center gap-2 text-sm text-[#ef3733]">
                <AlertCircle className="size-4" />
                {error}
              </p>
            ) : null}
            <Button type="submit" className="w-full">
              <LogIn className="size-4" />
              Sign in
            </Button>
          </CardContent>
        </form>
        <CardFooter className="flex-col items-start gap-1 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">Demo accounts</span>
          {seedUsers.map((u) => (
            <span key={u.username}>
              {u.username} / {u.password} ({u.role})
            </span>
          ))}
        </CardFooter>
      </Card>
    </div>
  );
}
