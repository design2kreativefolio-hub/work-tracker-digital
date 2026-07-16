"use client";

import { useEffect, useState } from "react";
import { api, apiErrorMessage } from "@/lib/api";
import { Client, DailyEntry } from "@/lib/types";
import { DAILY_STATUS_OPTIONS, PLATFORM_OPTIONS, exportCsv, fmtDate, statusBadgeClasses, todayISO } from "@/lib/helpers";
import { Button, Card, EmptyNote, Field, Input, SectionTitle, Select, Spinner, TableScroll } from "@/components/ui";
import { useAuth } from "@/lib/auth-context";

export default function DailyTrackerPage() {
  const { user } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [entries, setEntries] = useState<DailyEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    date: todayISO(),
    client: "",
    platform: PLATFORM_OPTIONS[0],
    status: "Published",
    description: "",
    link: "",
    notes: "",
  });

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [clientsRes, dailyRes] = await Promise.all([
        api.get<Client[]>("/api/clients/"),
        api.get<DailyEntry[]>("/api/daily/"),
      ]);
      setClients(clientsRes.data);
      setEntries(dailyRes.data);
      if (clientsRes.data.length) {
        setForm((f) => (f.client ? f : { ...f, client: String(clientsRes.data[0].id) }));
      }
      setLoading(false);
    })();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!form.description.trim()) {
      setError("Please add a content/task description.");
      return;
    }
    if (!form.client) {
      setError("Please add a client first (in Weekly Targets).");
      return;
    }
    setSaving(true);
    try {
      await api.post("/api/daily/", {
        date: form.date,
        client: Number(form.client),
        platform: form.platform,
        status: form.status,
        description: form.description.trim(),
        link: form.link.trim(),
        notes: form.notes.trim(),
      });
      setForm((f) => ({ ...f, description: "", link: "", notes: "" }));
      const res = await api.get<DailyEntry[]>("/api/daily/");
      setEntries(res.data);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this entry?")) return;
    await api.delete(`/api/daily/${id}/`);
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner className="h-8 w-8 text-primary-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <SectionTitle>Add Entry</SectionTitle>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <Field label="Date">
              <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </Field>
            <Field label="Client">
              <Select value={form.client} onChange={(e) => setForm({ ...form, client: e.target.value })}>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Platform">
              <Select value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })}>
                {PLATFORM_OPTIONS.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </Select>
            </Field>
            <Field label="Status">
              <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {DAILY_STATUS_OPTIONS.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </Select>
            </Field>
            <Field label="Updated By">
              <Input disabled value={user?.full_name ?? ""} />
            </Field>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <Field label="Content / Task Description">
                <Input
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="e.g. Carousel post - 5 villa features"
                />
              </Field>
            </div>
            <Field label="Post Link / File">
              <Input value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} placeholder="URL or filename" />
            </Field>
            <Field label="Notes">
              <Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Optional notes" />
            </Field>
          </div>

          {error && (
            <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</div>
          )}

          <div className="mt-5 flex gap-3">
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : "Add Entry"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() =>
                exportCsv(
                  "kreativefolio_daily_log.csv",
                  ["date", "client_name", "platform", "description", "status", "link", "notes", "owner_name"],
                  entries
                )
              }
            >
              Export CSV
            </Button>
          </div>
        </form>
      </Card>

      <Card>
        <SectionTitle>Daily Log</SectionTitle>
        <TableScroll>
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-surface">
              <tr className="border-b border-border text-[10.5px] uppercase tracking-wide text-gray-400">
                <th className="px-3 py-2.5 text-left">Date</th>
                <th className="px-3 py-2.5 text-left">Client</th>
                <th className="px-3 py-2.5 text-left">Platform</th>
                <th className="px-3 py-2.5 text-left">Description</th>
                <th className="px-3 py-2.5 text-left">Status</th>
                <th className="px-3 py-2.5 text-left">Link</th>
                <th className="px-3 py-2.5 text-left">Notes</th>
                <th className="px-3 py-2.5 text-left">By</th>
                <th className="px-3 py-2.5"></th>
              </tr>
            </thead>
            <tbody>
              {entries.map((e) => (
                <tr key={e.id} className="border-b border-border last:border-0 hover:bg-primary-50/40">
                  <td className="px-3 py-2.5 whitespace-nowrap">{fmtDate(e.date)}</td>
                  <td className="px-3 py-2.5">{e.client_name}</td>
                  <td className="px-3 py-2.5">{e.platform}</td>
                  <td className="px-3 py-2.5 max-w-xs">{e.description}</td>
                  <td className="px-3 py-2.5">
                    <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusBadgeClasses(e.status)}`}>
                      {e.status}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 max-w-[160px] truncate">{e.link}</td>
                  <td className="px-3 py-2.5 text-xs text-gray-400">{e.notes}</td>
                  <td className="px-3 py-2.5">{e.owner_name}</td>
                  <td className="px-3 py-2.5">
                    <button onClick={() => handleDelete(e.id)} className="text-xs font-semibold text-rose-500 hover:underline">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {entries.length === 0 && <EmptyNote>No entries yet — add your first update above.</EmptyNote>}
        </TableScroll>
      </Card>
    </div>
  );
}
