"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { Spinner } from "@/components/ui";
import Sidebar, { currentSectionLabel } from "@/components/Sidebar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, status } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
  }, [status, router]);

  if (status !== "authenticated" || !user) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-background">
        <Spinner className="h-8 w-8 text-primary-600" />
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex shrink-0 items-center justify-between border-b border-border bg-surface px-8 py-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-gray-400">Digital Marketing Work Tracker</p>
            <h1 className="text-lg font-semibold text-primary-600">{currentSectionLabel(pathname)}</h1>
          </div>
          <div className="text-right text-sm">
            <div className="font-semibold text-primary-600">{user.full_name}</div>
            <div className="text-xs uppercase tracking-wide text-accent-500">
              {user.role === "manager" ? "Manager · Admin" : "Digital Marketer"}
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto px-8 py-8">{children}</main>
      </div>
    </div>
  );
}
