"use client";

import { useEffect, useMemo, useState } from "react";
import { Bar } from "react-chartjs-2";
import { Target as TargetIcon, CheckCircle2, Clock, Award } from "lucide-react";
import "@/lib/chart-setup";
import { gridColor, tickColor } from "@/lib/chart-setup";
import { api } from "@/lib/api";
import { Client, DailyEntry, Target } from "@/lib/types";
import { fmtDate, mondayISO, todayISO } from "@/lib/helpers";
import { Badge, Card, EmptyNote, SectionTitle, Spinner, StatCard, TableScroll } from "@/components/ui";
import { useAuth } from "@/lib/auth-context";

interface WeeklyRow extends Target {
  pub: number;
  pen: number;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [targets, setTargets] = useState<Target[]>([]);
  const [daily, setDaily] = useState<DailyEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const [clientsRes, targetsRes, dailyRes] = await Promise.all([
        api.get<Client[]>("/api/clients/"),
        api.get<Target[]>("/api/targets/"),
        api.get<DailyEntry[]>("/api/daily/"),
      ]);
      setClients(clientsRes.data);
      setTargets(targetsRes.data);
      setDaily(dailyRes.data);
      setLoading(false);
    }
    load();
  }, []);

  const weeklyRows: WeeklyRow[] = useMemo(() => {
    const ws = mondayISO();
    const td = todayISO();
    return targets.map((t) => {
      const platformMatches = (p: string) =>
        t.platform.trim() === "" || /all/i.test(t.platform) ? true : p === t.platform;
      const inWeek = (e: DailyEntry) =>
        e.date >= ws && e.date <= td && e.client === t.client && platformMatches(e.platform);
      const pub = daily.filter((e) => inWeek(e) && e.status === "Published").length;
      const pen = daily.filter((e) => inWeek(e) && e.status === "Pending").length;
      return { ...t, pub, pen };
    });
  }, [targets, daily]);

  const totalTarget = weeklyRows.reduce((s, r) => s + (r.target || 0), 0);
  const totalPub = weeklyRows.reduce((s, r) => s + r.pub, 0);
  const totalPen = weeklyRows.reduce((s, r) => s + r.pen, 0);
  const trackable = weeklyRows.filter((r) => r.target > 0);
  const onTrack = trackable.filter((r) => r.pub >= r.target).length;

  const chartData = {
    labels: weeklyRows.map((r) => `${r.client_name} — ${r.platform || "All"}`),
    datasets: [
      { label: "Published", data: weeklyRows.map((r) => r.pub), backgroundColor: "#059669", borderRadius: 3 },
      { label: "Weekly Target", data: weeklyRows.map((r) => r.target || 0), backgroundColor: "#e4e6f0", borderRadius: 3 },
    ],
  };

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner className="h-8 w-8 text-primary-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-primary-600">
          Welcome back, {user?.full_name?.split(" ")[0]}
        </h1>
        <p className="text-sm text-gray-500">
          {user?.role === "manager"
            ? "Team-wide performance across all digital marketers."
            : "Your work performance this week."}
        </p>
      </div>

      {clients.length === 0 && (
        <Card className="border-accent-200 bg-accent-50">
          <p className="text-sm text-accent-700">
            No clients yet. Head to <strong>Weekly Targets</strong> to add your first client and target.
          </p>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard value={totalTarget} label="Weekly Target (Total)" tone="primary" icon={TargetIcon} />
        <StatCard value={totalPub} label="Published This Week" tone="emerald" icon={CheckCircle2} />
        <StatCard value={totalPen} label="Pending This Week" tone="rose" icon={Clock} />
        <StatCard value={`${onTrack} / ${trackable.length}`} label="Clients On Track" tone="accent" icon={Award} />
      </div>

      <Card>
        <SectionTitle>Published vs. Target — This Week</SectionTitle>
        <div className="h-64">
          <Bar
            data={chartData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              indexAxis: "y" as const,
              plugins: { legend: { position: "bottom", labels: { color: tickColor, font: { size: 11 } } } },
              scales: {
                x: { beginAtZero: true, ticks: { precision: 0, color: tickColor }, grid: { color: gridColor } },
                y: { ticks: { color: tickColor }, grid: { display: false } },
              },
            }}
          />
        </div>
      </Card>

      <Card>
        <SectionTitle>Detail by Client &amp; Platform</SectionTitle>
        <div className="mb-3 flex gap-8 text-xs text-gray-500">
          <div>
            Week start (Mon): <b className="text-primary-600">{fmtDate(mondayISO())}</b>
          </div>
          <div>
            Today: <b className="text-primary-600">{fmtDate(todayISO())}</b>
          </div>
        </div>
        <TableScroll>
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-surface">
              <tr className="border-b border-border text-[10.5px] uppercase tracking-wide text-gray-400">
                <th className="px-3 py-2.5 text-left">Client</th>
                <th className="px-3 py-2.5 text-left">Platform</th>
                <th className="px-3 py-2.5 text-left">Weekly Target</th>
                <th className="px-3 py-2.5 text-left">Published</th>
                <th className="px-3 py-2.5 text-left">Pending</th>
                <th className="px-3 py-2.5 text-left">Status</th>
                <th className="px-3 py-2.5 text-left">Notes</th>
              </tr>
            </thead>
            <tbody>
              {weeklyRows.map((t) => (
                <tr key={t.id} className="border-b border-border last:border-0 hover:bg-primary-50/40">
                  <td className="px-3 py-2.5">{t.client_name}</td>
                  <td className="px-3 py-2.5">{t.platform || "All Platforms"}</td>
                  <td className="px-3 py-2.5">{t.target || "-"}</td>
                  <td className="px-3 py-2.5">{t.pub}</td>
                  <td className="px-3 py-2.5">{t.pen}</td>
                  <td className="px-3 py-2.5">
                    {!t.target ? (
                      <Badge className="border-gray-200 bg-gray-50 text-gray-500">N/A</Badge>
                    ) : t.pub >= t.target ? (
                      <Badge className="border-emerald-200 bg-emerald-50 text-emerald-700">On Track</Badge>
                    ) : (
                      <Badge className="border-rose-200 bg-rose-50 text-rose-700">Behind</Badge>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-xs text-gray-400">{t.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {weeklyRows.length === 0 && <EmptyNote>No weekly targets set up yet.</EmptyNote>}
        </TableScroll>
      </Card>
    </div>
  );
}
