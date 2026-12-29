/**
 * Sign-in for the demo accounts. Who is signed in is kept between visits, and
 * shows on every screen at once.
 *
 *   // src/App.tsx: the sign-in page is open to everyone, the rest needs a user
 *   <Route path="/login" element={<Login />} />
 *   <Route element={<RequireSignIn><Layout /></RequireSignIn>}>...</Route>
 *
 *   signIn({ username: "alice", name: "Alice Morgan", role: "employee" });
 *   const user = useUser();   // null when nobody is signed in
 *   signOut();
 *
 * This decides what the screens show. It is not protection: anyone can change
 * what their own browser stores.
 */
import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";

import type { Role } from "@/lib/data";
import { createStore } from "@/lib/store";

export interface User {
  username: string;
  name: string;
  role: Role;
}

const session = createStore<User | null>("session", () => null);

/** Who is signed in, or null. Redraws when that changes. */
export function useUser(): User | null {
  return session.use();
}

export function signIn(user: User): void {
  session.set(user);
}

export function signOut(): void {
  session.set(null);
}

/** Shows its content only to someone signed in; sends anyone else to /login. */
export function RequireSignIn({ children }: { children: ReactNode }) {
  const user = useUser();
  const location = useLocation();
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <>{children}</>;
}
