import { Outlet } from "react-router-dom";

import { AppShell, type NavItem } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Calendar, LayoutDashboard, LogOut } from "@/lib/icons";
import { CalendarCheck, Settings } from "lucide-react";
import { signOut, useUser } from "@/lib/auth";

const nav: NavItem[] = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Book a room", href: "/book", icon: Calendar },
  { label: "My bookings", href: "/bookings", icon: CalendarCheck },
];

const adminNav: NavItem = { label: "Admin", href: "/admin", icon: Settings };

const logo = (
  <svg
    viewBox="0 0 24 24"
    className="size-7 text-[#31439b]"
    fill="currentColor"
    aria-hidden="true"
  >
    <rect x="1" y="1" width="22" height="22" rx="6" />
    <rect x="5" y="7" width="14" height="13" rx="2" fill="#ffffff" />
    <rect x="7.5" y="3.5" width="2" height="5" rx="1" />
    <rect x="14.5" y="3.5" width="2" height="5" rx="1" />
    <rect x="5" y="11" width="14" height="1.6" />
  </svg>
);

export default function Layout() {
  const user = useUser();
  return (
    <AppShell
      layout="topbar"
      appName="RoomSyncc"
      logo={logo}
      nav={user?.role === "admin" ? [...nav, adminNav] : nav}
      topBar={
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-[#0e0e2c]">{user?.name}</span>
          <Button variant="outline" size="sm" onClick={signOut}>
            <LogOut className="size-4" />
            Log out
          </Button>
        </div>
      }
    >
      <Outlet />
    </AppShell>
  );
}
