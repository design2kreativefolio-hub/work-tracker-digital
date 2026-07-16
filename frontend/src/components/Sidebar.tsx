"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ListChecks,
  ClipboardList,
  Search,
  Megaphone,
  Target,
  Users,
  UserCircle,
  LogOut,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/daily", label: "Daily Tracker", icon: ListChecks },
  { href: "/tasks", label: "Task Tracker", icon: ClipboardList },
  { href: "/seo", label: "SEO Tracker", icon: Search },
  { href: "/ads", label: "Ads Tracker", icon: Megaphone },
  { href: "/targets", label: "Weekly Targets", icon: Target },
];

export const NAV_ITEMS_ALL = [...NAV_ITEMS, { href: "/team", label: "Team", icon: Users }];

export function currentSectionLabel(pathname: string | null): string {
  const match = NAV_ITEMS_ALL.find((item) => pathname === item.href || pathname?.startsWith(item.href + "/"));
  if (match) return match.label;
  if (pathname?.startsWith("/profile")) return "Profile";
  return "Dashboard";
}

export default function Sidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  if (!user) return null;
  const items = user.role === "manager" ? [...NAV_ITEMS, { href: "/team", label: "Team", icon: Users }] : NAV_ITEMS;

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-accent-400/30 bg-primary-600 text-white">
      <div className="flex items-center gap-2 px-5 py-6">
        <Image src="/logo-white.png" alt="Kreativefolio" width={150} height={30} priority />
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3">
        {items.map((item) => {
          const active = pathname === item.href || pathname?.startsWith(item.href + "/");
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                active ? "bg-white/15 text-white" : "text-primary-200 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon size={18} strokeWidth={2} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3">
        <Link
          href="/profile"
          className={`mb-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
            pathname?.startsWith("/profile")
              ? "bg-white/10 text-white"
              : "text-primary-200 hover:bg-white/5 hover:text-white"
          }`}
        >
          <UserCircle size={18} strokeWidth={2} />
          <div className="min-w-0 flex-1 text-left">
            <div className="truncate">{user.full_name}</div>
            <div className="text-[10px] uppercase tracking-wide text-accent-300">
              {user.role === "manager" ? "Manager · Admin" : "Digital Marketer"}
            </div>
          </div>
        </Link>
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-primary-200 transition hover:bg-white/5 hover:text-white"
        >
          <LogOut size={18} strokeWidth={2} />
          Log out
        </button>
      </div>
    </aside>
  );
}
