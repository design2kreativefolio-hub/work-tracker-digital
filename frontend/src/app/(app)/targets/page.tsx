"use client";

import { useEffect, useState } from "react";
import { api, apiErrorMessage } from "@/lib/api";
import { Client, Target } from "@/lib/types";
import { Button, Card, EmptyNote, Field, Input, SectionTitle, Select, Spinner, TableScroll } from "@/components/ui";

export default function TargetsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [targets, setTargets] = useState<Target[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingClient, setSavingClient] = useState(false);
  const [savingTarget, setSavingTarget] = useState(false);

  const [newClientName, setNewClientName] = useState("");
  const [targetForm, setTargetForm] = useState({ client: "", platform: "", target: "1", notes: "" });

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [clientsRes, targetsRes] = await Promise.all([
        api.get<Client[]>("/api/clients/"),
        api.get<Target[]>("/api/targets/"),
      ]);
      setClients(clientsRes.data);
      setTargets(targetsRes.data);
      if (clientsRes.data.length) {
        setTargetForm((f) => (f.client ? f : { ...f, client: String(clientsRes.data[0].id) }));
      }
      setLoading(false);
    })();
  }, []);

  async function handleAddClient(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const name = newClientName.trim();
    if (!name) return;
    setSavingClient(true);
    try {
      const res = await api.post<Client>("/api/clients/", { name });
      setClients((prev) => [...prev, res.data].sort((a, b) => a.name.localeCompare(b.name)));
      setNewClientName("");
      if (!targetForm.client) setTargetForm((f) => ({ ...f, client: String(res.data.id) }));
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setSavingClient(false);
    }
  }

  async function handleDeleteClient(id: number) {
    if (!confirm("Delete this client? Their targets, daily entries, SEO tasks and tasks will also be removed.")) return;
    await api.delete(`/api/clients/${id}/`);
    setClients((prev) => prev.filter((c) => c.id !== id));
    setTargets((prev) => prev.filter((t) => t.client !== id));
  }

  async function handleAddTarget(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!targetForm.client || !targetForm.platform.trim()) {
      setError("Please select a client and enter a platform.");
      return;
    }
    setSavingTarget(true);
    try {
      const res = await api.post<Target>("/api/targets/", {
        client: Number(targetForm.client),
        platform: targetForm.platform.trim(),
        target: Number(targetForm.target) || 0,
        notes: targetForm.notes.trim(),
      });
      setTargets((prev) => [...prev, res.data]);
      setTargetForm((f) => ({ ...f, platform: "", target: "1", notes: "" }));
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setSavingTarget(false);
    }
  }

  async function handleUpdateTarget(id: number, value: string) {
    const target = Number(value) || 0;
    setTargets((prev) => prev.map((t) => (t.id === id ? { ...t, target } : t)));
    await api.patch(`/api/targets/${id}/`, { target });
  }

  async function handleDeleteTarget(id: number) {
    if (!confirm("Delete this target row?")) return;
    await api.delete(`/api/targets/${id}/`);
    setTargets((prev) => prev.filter((t) => t.id !== id));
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
        <SectionTitle>Clients</SectionTitle>
        <div className="flex flex-wrap gap-2">
          {clients.map((c) => (
            <span
              key={c.id}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-primary-50 px-3 py-1 text-sm text-primary-700"
            >
              {c.name}
              <button
                onClick={() => handleDeleteClient(c.id)}
                className="text-primary-400 hover:text-rose-500"
                title="Delete client"
              >
                ×
              </button>
            </span>
          ))}
          {clients.length === 0 && <span className="text-sm text-gray-400">No clients yet — add one below.</span>}
        </div>
        <form onSubmit={handleAddClient} className="mt-4 flex max-w-sm gap-2">
          <Input
            value={newClientName}
            onChange={(e) => setNewClientName(e.target.value)}
            placeholder="New client name"
          />
          <Button type="submit" disabled={savingClient}>
            {savingClient ? "Adding…" : "Add Client"}
          </Button>
        </form>
      </Card>

      <Card>
        <SectionTitle>Weekly Targets</SectionTitle>
        <TableScroll>
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-surface">
              <tr className="border-b border-border text-[10.5px] uppercase tracking-wide text-gray-400">
                <th className="px-3 py-2.5 text-left">Client</th>
                <th className="px-3 py-2.5 text-left">Platform</th>
                <th className="px-3 py-2.5 text-left">Weekly Target</th>
                <th className="px-3 py-2.5 text-left">Notes</th>
                <th className="px-3 py-2.5"></th>
              </tr>
            </thead>
            <tbody>
              {targets.map((t) => (
                <tr key={t.id} className="border-b border-border last:border-0 hover:bg-primary-50/40">
                  <td className="px-3 py-2.5">{t.client_name}</td>
                  <td className="px-3 py-2.5">{t.platform}</td>
                  <td className="px-3 py-2.5">
                    <input
                      type="number"
                      min={0}
                      defaultValue={t.target}
                      onBlur={(e) => handleUpdateTarget(t.id, e.target.value)}
                      className="w-20 rounded-md border border-border px-2 py-1 text-sm"
                    />
                  </td>
                  <td className="px-3 py-2.5 text-xs text-gray-400">{t.notes}</td>
                  <td className="px-3 py-2.5">
                    <button onClick={() => handleDeleteTarget(t.id)} className="text-xs font-semibold text-rose-500 hover:underline">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {targets.length === 0 && <EmptyNote>No weekly targets yet — add one below.</EmptyNote>}
        </TableScroll>

        <form onSubmit={handleAddTarget} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Client">
            <Select value={targetForm.client} onChange={(e) => setTargetForm({ ...targetForm, client: e.target.value })}>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Platform">
            <Input
              value={targetForm.platform}
              onChange={(e) => setTargetForm({ ...targetForm, platform: e.target.value })}
              placeholder="e.g. Instagram"
            />
          </Field>
          <Field label="Weekly Target">
            <Input
              type="number"
              min={0}
              value={targetForm.target}
              onChange={(e) => setTargetForm({ ...targetForm, target: e.target.value })}
            />
          </Field>
          <Field label="Notes">
            <Input value={targetForm.notes} onChange={(e) => setTargetForm({ ...targetForm, notes: e.target.value })} />
          </Field>
          {error && (
            <div className="sm:col-span-2 lg:col-span-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-600">
              {error}
            </div>
          )}
          <div className="sm:col-span-2 lg:col-span-4">
            <Button type="submit" disabled={savingTarget}>
              {savingTarget ? "Adding…" : "Add Target Row"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
