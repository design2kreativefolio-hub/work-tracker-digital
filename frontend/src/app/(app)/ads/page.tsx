"use client";

import { useEffect, useMemo, useState } from "react";
import { Megaphone, Wallet, Users2, Calculator } from "lucide-react";
import { api, apiErrorMessage } from "@/lib/api";
import { AdCampaign, Client } from "@/lib/types";
import {
  AD_OBJECTIVE_OPTIONS,
  AD_PLATFORM_OPTIONS,
  AD_STATUS_OPTIONS,
  exportCsv,
  fmtDate,
  statusBadgeClasses,
  todayISO,
} from "@/lib/helpers";
import {
  Button,
  Card,
  EmptyNote,
  Field,
  Input,
  SectionTitle,
  Select,
  Spinner,
  StatCard,
  TableScroll,
} from "@/components/ui";

const emptyForm = {
  client: "",
  platform: AD_PLATFORM_OPTIONS[0],
  campaign_name: "",
  objective: AD_OBJECTIVE_OPTIONS[0],
  status: "Active",
  start_date: todayISO(),
  end_date: "",
  budget: "",
  amount_spent: "0",
  leads: "0",
  link: "",
  notes: "",
};

export default function AdsTrackerPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [ads, setAds] = useState<AdCampaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [clientsRes, adsRes] = await Promise.all([
        api.get<Client[]>("/api/clients/"),
        api.get<AdCampaign[]>("/api/ads/"),
      ]);
      setClients(clientsRes.data);
      setAds(adsRes.data);
      if (clientsRes.data.length) {
        setForm((f) => (f.client ? f : { ...f, client: String(clientsRes.data[0].id) }));
      }
      setLoading(false);
    })();
  }, []);

  const stats = useMemo(() => {
    const active = ads.filter((a) => a.status === "Active").length;
    const totalSpend = ads.reduce((s, a) => s + (Number(a.amount_spent) || 0), 0);
    const totalLeads = ads.reduce((s, a) => s + (a.leads || 0), 0);
    const costPerLead = totalLeads > 0 ? totalSpend / totalLeads : 0;
    return { active, totalSpend, totalLeads, costPerLead };
  }, [ads]);

  function set<K extends keyof typeof emptyForm>(key: K, value: (typeof emptyForm)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!form.campaign_name.trim()) {
      setError("Please add a campaign name.");
      return;
    }
    if (!form.client) {
      setError("Please add a client first (in Weekly Targets).");
      return;
    }
    setSaving(true);
    try {
      await api.post("/api/ads/", {
        client: Number(form.client),
        platform: form.platform,
        campaign_name: form.campaign_name.trim(),
        objective: form.objective,
        status: form.status,
        start_date: form.start_date || null,
        end_date: form.end_date || null,
        budget: form.budget ? Number(form.budget) : null,
        amount_spent: Number(form.amount_spent) || 0,
        leads: Number(form.leads) || 0,
        link: form.link.trim(),
        notes: form.notes.trim(),
      });
      setForm((f) => ({ ...emptyForm, client: f.client }));
      const res = await api.get<AdCampaign[]>("/api/ads/");
      setAds(res.data);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this ad campaign?")) return;
    await api.delete(`/api/ads/${id}/`);
    setAds((prev) => prev.filter((a) => a.id !== id));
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
        <StatCard value={stats.active} label="Active Campaigns" tone="emerald" icon={Megaphone} />
        <StatCard value={`AED ${stats.totalSpend.toFixed(0)}`} label="Total Ad Spend" tone="primary" icon={Wallet} />
        <StatCard value={stats.totalLeads} label="Total Leads" tone="accent" icon={Users2} />
        <StatCard value={`AED ${stats.costPerLead.toFixed(0)}`} label="Avg. Cost / Lead" tone="gray" icon={Calculator} />
      </div>

      <Card>
        <SectionTitle>Add Ad Campaign</SectionTitle>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Client">
              <Select value={form.client} onChange={(e) => set("client", e.target.value)}>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Platform">
              <Select value={form.platform} onChange={(e) => set("platform", e.target.value)}>
                {AD_PLATFORM_OPTIONS.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </Select>
            </Field>
            <Field label="Campaign Name">
              <Input
                value={form.campaign_name}
                onChange={(e) => set("campaign_name", e.target.value)}
                placeholder="e.g. Ramadan Villas Push"
              />
            </Field>
            <Field label="Objective">
              <Select value={form.objective} onChange={(e) => set("objective", e.target.value)}>
                {AD_OBJECTIVE_OPTIONS.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </Select>
            </Field>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Status">
              <Select value={form.status} onChange={(e) => set("status", e.target.value)}>
                {AD_STATUS_OPTIONS.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </Select>
            </Field>
            <Field label="Start Date">
              <Input type="date" value={form.start_date} onChange={(e) => set("start_date", e.target.value)} />
            </Field>
            <Field label="End Date">
              <Input type="date" value={form.end_date} onChange={(e) => set("end_date", e.target.value)} />
            </Field>
            <Field label="Budget">
              <Input
                type="number"
                min={0}
                value={form.budget}
                onChange={(e) => set("budget", e.target.value)}
                placeholder="Total planned budget"
              />
            </Field>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Amount Spent">
              <Input
                type="number"
                min={0}
                value={form.amount_spent}
                onChange={(e) => set("amount_spent", e.target.value)}
              />
            </Field>
            <Field label="Leads Generated">
              <Input type="number" min={0} value={form.leads} onChange={(e) => set("leads", e.target.value)} />
            </Field>
            <div className="lg:col-span-2">
              <Field label="Ad / Campaign Link">
                <Input value={form.link} onChange={(e) => set("link", e.target.value)} placeholder="Ads Manager link" />
              </Field>
            </div>
          </div>

          <div className="mt-4">
            <Field label="Notes">
              <Input value={form.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Optional notes" />
            </Field>
          </div>

          {error && (
            <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</div>
          )}

          <div className="mt-5 flex gap-3">
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : "Add Campaign"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() =>
                exportCsv(
                  "kreativefolio_ads_log.csv",
                  [
                    "client_name", "platform", "campaign_name", "objective", "status", "start_date", "end_date",
                    "budget", "amount_spent", "leads", "link", "notes", "owner_name",
                  ],
                  ads
                )
              }
            >
              Export CSV
            </Button>
          </div>
        </form>
      </Card>

      <Card>
        <SectionTitle>Ad Campaign Log</SectionTitle>
        <TableScroll>
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-surface">
              <tr className="border-b border-border text-[10.5px] uppercase tracking-wide text-gray-400">
                <th className="px-3 py-2.5 text-left">Client</th>
                <th className="px-3 py-2.5 text-left">Platform</th>
                <th className="px-3 py-2.5 text-left">Campaign</th>
                <th className="px-3 py-2.5 text-left">Objective</th>
                <th className="px-3 py-2.5 text-left">Status</th>
                <th className="px-3 py-2.5 text-left">Start</th>
                <th className="px-3 py-2.5 text-left">End</th>
                <th className="px-3 py-2.5 text-left">Budget</th>
                <th className="px-3 py-2.5 text-left">Spent</th>
                <th className="px-3 py-2.5 text-left">Leads</th>
                <th className="px-3 py-2.5 text-left">Cost/Lead</th>
                <th className="px-3 py-2.5 text-left">By</th>
                <th className="px-3 py-2.5"></th>
              </tr>
            </thead>
            <tbody>
              {ads.map((a) => {
                const costPerLead = a.leads > 0 ? Number(a.amount_spent) / a.leads : null;
                return (
                  <tr key={a.id} className="border-b border-border last:border-0 hover:bg-primary-50/40">
                    <td className="px-3 py-2.5 whitespace-nowrap">{a.client_name}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap">{a.platform}</td>
                    <td className="px-3 py-2.5">{a.campaign_name}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap">{a.objective}</td>
                    <td className="px-3 py-2.5">
                      <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusBadgeClasses(a.status)}`}>
                        {a.status}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">{fmtDate(a.start_date)}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap">{fmtDate(a.end_date)}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap">{a.budget ?? "-"}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap">{a.amount_spent}</td>
                    <td className="px-3 py-2.5">{a.leads}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap">{costPerLead !== null ? costPerLead.toFixed(1) : "-"}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap">{a.owner_name}</td>
                    <td className="px-3 py-2.5">
                      <button onClick={() => handleDelete(a.id)} className="text-xs font-semibold text-rose-500 hover:underline">
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {ads.length === 0 && <EmptyNote>No ad campaigns logged yet — add your first campaign above.</EmptyNote>}
        </TableScroll>
      </Card>
    </div>
  );
}
