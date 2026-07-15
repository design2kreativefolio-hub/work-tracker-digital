"use client";

import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

type Status = { state: "loading" } | { state: "ok"; data: unknown } | { state: "error"; message: string };

export default function Home() {
  const [status, setStatus] = useState<Status>({ state: "loading" });

  useEffect(() => {
    fetch(`${API_URL}/api/health/`)
      .then((res) => {
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        return res.json();
      })
      .then((data) => setStatus({ state: "ok", data }))
      .catch((err) => setStatus({ state: "error", message: err.message }));
  }, []);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-zinc-50 font-sans dark:bg-black">
      <h1 className="text-3xl font-semibold text-black dark:text-zinc-50">
        Work Tracker Digital
      </h1>
      <p className="text-zinc-600 dark:text-zinc-400">Next.js frontend &harr; Django backend</p>

      <div className="rounded-lg border border-black/10 px-6 py-4 text-sm dark:border-white/10">
        {status.state === "loading" && <span>Checking backend connection…</span>}
        {status.state === "ok" && (
          <span className="text-green-600 dark:text-green-400">
            Backend responded: {JSON.stringify(status.data)}
          </span>
        )}
        {status.state === "error" && (
          <span className="text-red-600 dark:text-red-400">
            Could not reach backend at {API_URL}: {status.message}
          </span>
        )}
      </div>
    </div>
  );
}
