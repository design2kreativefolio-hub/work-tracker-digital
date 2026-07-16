"use client";

import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { api, apiErrorMessage } from "@/lib/api";
import { Client, SeoEntry } from "@/lib/types";
import { SEO_STATUS_OPTIONS, SEO_TYPE_OPTIONS, exportCsv, fmtDate, mondayISO, statusBadgeClasses, todayISO } from "@/lib/helpers";
import { Button, Card, EmptyNote, Field, Input, SectionTitle, Select, Spinner, StatCard, TableScroll } from "@/components/ui";

export default function SeoTrackerPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [entries, setEntries] = useState<SeoEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    date: todayISO(),
    client: "",
    seo_type: SEO_TYPE_OPTIONS[0],
    qty: "1",
    status: "Completed",
    description: "",
    link: "",
    notes: "",
  });

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [clientsRes, seoRes] = await Promise.all([
        api.get<Client[]>("/api/clients/"),
        api.get<SeoEntry[]>("/api/seo/"),
      ]);
      setClients(clientsRes.data);
      setEntries(seoRes.data);
      if (clientsRes.data.length) {
        setForm((f) => (f.client ? f : { ...f, client: String(clientsRes.data[0].id) }));
      }
      setLoading(false);
    })();
  }, []);

  const summary = useMemo(() => {
    const ws = mondayISO();
    const td = todayISO();
    return SEO_TYPE_OPTIONS.map((type) => {
      const weekTotal = entries
        .filter((e) => e.seo_type === type && e.date >= ws && e.date <= td)
        .reduce((s, e) => s + (Number(e.qty) || 1), 0);
      const allTotal = entries.filter((e) => e.seo_type === type).reduce((s, e) => s + (Number(e.qty) || 1), 0);
      return { type, weekTotal, allTotal };
    });
  }, [entries]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!form.description.trim()) {
      setError("Please add a description.");
      return;
    }
    if (!form.client) {
      setError("Please add a client first (in Weekly Targets).");
      return;
    }
    setSaving(true);
    try {
      await api.post("/api/seo/", {
        date: form.date,
        client: Number(form.client),
        seo_type: form.seo_type,
        qty: Number(form.qty) || 0,
        status: form.status,
        description: form.description.trim(),
        link: form.link.trim(),
        notes: form.notes.trim(),
      });
      setForm((f) => ({ ...f, description: "", link: "", notes: "", qty: "1" }));
      const res = await api.get<SeoEntry[]>("/api/seo/");
      setEntries(res.data);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this SEO task?")) return;
    await api.delete(`/api/seo/${id}/`);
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
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {summary.map((s) => (
          <StatCard
            key={s.type}
            value={s.weekTotal}
            label={`${s.type} (Week)`}
            sublabel={`${s.allTotal} all time`}
            tone="accent"
            icon={Search}
          />
        ))}
      </div>

      <Card>
        <SectionTitle>Add SEO Task</SectionTitle>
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
            <Field label="SEO Task Type">
              <Select value={form.seo_type} onChange={(e) => setForm({ ...form, seo_type: e.target.value })}>
                {SEO_TYPE_OPTIONS.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </Select>
            </Field>
            <Field label="Quantity">
              <Input type="number" min={0} value={form.qty} onChange={(e) => setForm({ ...form, qty: e.target.value })} />
            </Field>
            <Field label="Status">
              <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {SEO_STATUS_OPTIONS.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </Select>
            </Field>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <Field label="Description">
                <Input
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="e.g. Guest post outreach - 3 sites"
                />
              </Field>
            </div>
            <Field label="Reference / Link">
              <Input value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} />
            </Field>
            <Field label="Notes">
              <Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </Field>
          </div>

          {error && (
            <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</div>
          )}

          <div className="mt-5 flex gap-3">
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : "Add SEO Task"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() =>
                exportCsv(
                  "kreativefolio_seo_log.csv",
                  ["date", "client_name", "seo_type", "qty", "description", "status", "link", "notes", "owner_name"],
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
        <SectionTitle>SEO Log</SectionTitle>
        <TableScroll>
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-surface">
              <tr className="border-b border-border text-[10.5px] uppercase tracking-wide text-gray-400">
                <th className="px-3 py-2.5 text-left">Date</th>
                <th className="px-3 py-2.5 text-left">Client</th>
                <th className="px-3 py-2.5 text-left">Type</th>
                <th className="px-3 py-2.5 text-left">Qty</th>
                <th className="px-3 py-2.5 text-left">Description</th>
                <th className="px-3 py-2.5 text-left">Status</th>
                <th className="px-3 py-2.5 text-left">Reference</th>
                <th className="px-3 py-2.5 text-left">Notes</th>
                <th className="px-3 py-2.5"></th>
              </tr>
            </thead>
            <tbody>
              {entries.map((e) => (
                <tr key={e.id} className="border-b border-border last:border-0 hover:bg-primary-50/40">
                  <td className="px-3 py-2.5 whitespace-nowrap">{fmtDate(e.date)}</td>
                  <td className="px-3 py-2.5">{e.client_name}</td>
                  <td className="px-3 py-2.5">{e.seo_type}</td>
                  <td className="px-3 py-2.5">{e.qty || 1}</td>
                  <td className="px-3 py-2.5 max-w-xs">{e.description}</td>
                  <td className="px-3 py-2.5">
                    <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusBadgeClasses(e.status)}`}>
                      {e.status}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 max-w-[160px] truncate">{e.link}</td>
                  <td className="px-3 py-2.5 text-xs text-gray-400">{e.notes}</td>
                  <td className="px-3 py-2.5">
                    <button onClick={() => handleDelete(e.id)} className="text-xs font-semibold text-rose-500 hover:underline">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {entries.length === 0 && <EmptyNote>No SEO tasks logged yet.</EmptyNote>}
        </TableScroll>
      </Card>
    </div>
  );
}
