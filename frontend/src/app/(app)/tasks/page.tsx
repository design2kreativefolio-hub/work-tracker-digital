"use client";

import { useEffect, useMemo, useState } from "react";
import { Bar } from "react-chartjs-2";
import {
  ClipboardList,
  Clock,
  AlertCircle,
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  TrendingUp,
  ChevronDown,
} from "lucide-react";
import "@/lib/chart-setup";
import { gridColor, tickColor } from "@/lib/chart-setup";
import { api, apiErrorMessage } from "@/lib/api";
import { Client, Task } from "@/lib/types";
import {
  CONTENT_PILLAR_OPTIONS,
  INVOICE_OPTIONS,
  PRIORITY_OPTIONS,
  TASK_PLATFORM_OPTIONS,
  TASK_STATUS_OPTIONS,
  TASK_TYPE_OPTIONS,
  exportCsv,
  fmtDate,
  priorityBadgeClasses,
  statusBadgeClasses,
  todayISO,
} from "@/lib/helpers";
import {
  Badge,
  Button,
  Card,
  EmptyNote,
  Field,
  FormSubtitle,
  Input,
  SectionTitle,
  Select,
  Spinner,
  StatCard,
  TableScroll,
  Textarea,
} from "@/components/ui";

const emptyForm = {
  client: "",
  campaign: "",
  platform: TASK_PLATFORM_OPTIONS[0],
  task_type: TASK_TYPE_OPTIONS[0],
  title: "",
  brief: "",
  priority: "Medium",
  assigned_to: "",
  requested_by: "",
  start_date: "",
  due_date: "",
  status: "Not Started",
  pillar: CONTENT_PILLAR_OPTIONS[0],
  format: "",
  language: "",
  copy_status: "Pending",
  design_status: "Pending",
  approver: "",
  publish_at: "",
  cta: "",
  hashtags: "",
  revisions: "0",
  asset_link: "",
  post_link: "",
  budget: "",
  kpi: "",
  results: "",
  notes: "",
  invoice: "Not Required",
};

export default function TaskTrackerPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [clientsRes, tasksRes] = await Promise.all([
        api.get<Client[]>("/api/clients/"),
        api.get<Task[]>("/api/tasks/"),
      ]);
      setClients(clientsRes.data);
      setTasks(tasksRes.data);
      setForm((f) => (f.client ? f : { ...f, client: clientsRes.data[0] ? String(clientsRes.data[0].id) : "" }));
      setLoading(false);
    })();
  }, []);

  const assignedOptions = useMemo(
    () => Array.from(new Set(tasks.map((t) => t.assigned_to).filter(Boolean))),
    [tasks]
  );

  const stats = useMemo(() => {
    const td = todayISO();
    const total = tasks.length;
    const inProgress = tasks.filter((t) => t.status === "In Progress").length;
    const pendingApproval = tasks.filter((t) => t.status === "Client Review").length;
    const overdue = tasks.filter((t) => t.due_date && t.due_date < td && !["Completed", "Published"].includes(t.status)).length;
    const scheduled = tasks.filter((t) => t.status === "Scheduled").length;
    const completed = tasks.filter((t) => t.status === "Completed").length;

    const platformCounts: Record<string, number> = {};
    tasks.filter((t) => t.status === "Published").forEach((t) => {
      platformCounts[t.platform] = (platformCounts[t.platform] || 0) + 1;
    });
    let topPlatform = "No data yet";
    let topCount = 0;
    Object.entries(platformCounts).forEach(([p, c]) => {
      if (c > topCount) {
        topPlatform = p;
        topCount = c;
      }
    });
    return { total, inProgress, pendingApproval, overdue, scheduled, completed, topPlatform, topCount };
  }, [tasks]);

  const teamChartData = useMemo(() => {
    const byTeam: Record<string, number> = {};
    tasks.forEach((t) => {
      const k = t.assigned_to || "Unassigned";
      byTeam[k] = (byTeam[k] || 0) + 1;
    });
    const labels = Object.keys(byTeam).length ? Object.keys(byTeam) : ["No tasks yet"];
    const data = Object.values(byTeam).length ? Object.values(byTeam) : [0];
    return { labels, datasets: [{ label: "Tasks", data, backgroundColor: "#1c1e54", borderRadius: 3 }] };
  }, [tasks]);

  const clientChartData = useMemo(() => {
    const byClient: Record<string, number> = {};
    tasks.forEach((t) => {
      const k = t.client_name || "Unspecified";
      byClient[k] = (byClient[k] || 0) + 1;
    });
    const labels = Object.keys(byClient).length ? Object.keys(byClient) : ["No tasks yet"];
    const data = Object.values(byClient).length ? Object.values(byClient) : [0];
    return { labels, datasets: [{ label: "Tasks", data, backgroundColor: "#cc9b6f", borderRadius: 3 }] };
  }, [tasks]);

  const monthChartData = useMemo(() => {
    const months: { key: string; label: string }[] = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
        label: d.toLocaleDateString("en-GB", { month: "short", year: "2-digit" }),
      });
    }
    const counts = months.map((m) => tasks.filter((t) => t.publish_at && String(t.publish_at).slice(0, 7) === m.key).length);
    return {
      labels: months.map((m) => m.label),
      datasets: [{ label: "Tasks Published", data: counts, backgroundColor: "#059669", borderRadius: 3 }],
    };
  }, [tasks]);

  function set<K extends keyof typeof emptyForm>(key: K, value: (typeof emptyForm)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function startEdit(task: Task) {
    setEditingId(task.id);
    setShowAdvanced(true);
    setError("");
    setForm({
      client: String(task.client),
      campaign: task.campaign,
      platform: task.platform || TASK_PLATFORM_OPTIONS[0],
      task_type: task.task_type || TASK_TYPE_OPTIONS[0],
      title: task.title,
      brief: task.brief,
      priority: task.priority,
      assigned_to: task.assigned_to,
      requested_by: task.requested_by,
      start_date: task.start_date ?? "",
      due_date: task.due_date ?? "",
      status: task.status,
      pillar: task.pillar || CONTENT_PILLAR_OPTIONS[0],
      format: task.format,
      language: task.language,
      copy_status: task.copy_status,
      design_status: task.design_status,
      approver: task.approver,
      publish_at: task.publish_at ? task.publish_at.slice(0, 16) : "",
      cta: task.cta,
      hashtags: task.hashtags,
      revisions: String(task.revisions),
      asset_link: task.asset_link,
      post_link: task.post_link,
      budget: task.budget !== null ? String(task.budget) : "",
      kpi: task.kpi,
      results: task.results,
      notes: task.notes,
      invoice: task.invoice,
    });
    window.scrollTo({ top: document.getElementById("task-form")?.offsetTop ?? 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setShowAdvanced(false);
    setError("");
    setForm((f) => ({ ...emptyForm, client: f.client }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!form.title.trim()) {
      setError("Please add a Task Title.");
      return;
    }
    if (!form.client) {
      setError("Please add a client first (in Weekly Targets).");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        client: Number(form.client),
        campaign: form.campaign.trim(),
        title: form.title.trim(),
        brief: form.brief.trim(),
        assigned_to: form.assigned_to.trim(),
        requested_by: form.requested_by.trim(),
        start_date: form.start_date || null,
        due_date: form.due_date || null,
        format: form.format.trim(),
        language: form.language.trim(),
        approver: form.approver.trim(),
        publish_at: form.publish_at || null,
        cta: form.cta.trim(),
        hashtags: form.hashtags.trim(),
        revisions: Number(form.revisions) || 0,
        asset_link: form.asset_link.trim(),
        post_link: form.post_link.trim(),
        budget: form.budget ? Number(form.budget) : null,
        kpi: form.kpi.trim(),
        results: form.results.trim(),
        notes: form.notes.trim(),
      };
      if (editingId) {
        await api.patch(`/api/tasks/${editingId}/`, payload);
      } else {
        await api.post("/api/tasks/", payload);
      }
      setEditingId(null);
      setShowAdvanced(false);
      setForm((f) => ({ ...emptyForm, client: f.client }));
      const res = await api.get<Task[]>("/api/tasks/");
      setTasks(res.data);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this task?")) return;
    await api.delete(`/api/tasks/${id}/`);
    setTasks((prev) => prev.filter((t) => t.id !== id));
    if (editingId === id) cancelEdit();
  }

  const barOptions = (indexAxis: "x" | "y" = "y") => ({
    responsive: true,
    maintainAspectRatio: false,
    indexAxis,
    plugins: { legend: { display: false } },
    scales:
      indexAxis === "y"
        ? {
            x: { beginAtZero: true, ticks: { precision: 0, color: tickColor }, grid: { color: gridColor } },
            y: { ticks: { color: tickColor }, grid: { display: false } },
          }
        : {
            y: { beginAtZero: true, ticks: { precision: 0, color: tickColor }, grid: { color: gridColor } },
            x: { ticks: { color: tickColor }, grid: { display: false } },
          },
  });

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner className="h-8 w-8 text-primary-600" />
      </div>
    );
  }

  const csvHeaders: (keyof Task & string)[] = [
    "task_code", "client_name", "campaign", "platform", "task_type", "title", "brief", "priority",
    "assigned_to", "requested_by", "start_date", "due_date", "status", "pillar", "format", "language",
    "copy_status", "design_status", "approver", "publish_at", "cta", "hashtags", "revisions",
    "asset_link", "post_link", "budget", "kpi", "results", "notes", "invoice", "owner_name",
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        <StatCard value={stats.total} label="Total Tasks" tone="primary" icon={ClipboardList} />
        <StatCard value={stats.inProgress} label="Tasks In Progress" tone="primary" icon={Clock} />
        <StatCard value={stats.pendingApproval} label="Pending Client Approvals" tone="accent" icon={AlertCircle} />
        <StatCard value={stats.overdue} label="Overdue Tasks" tone="rose" icon={AlertTriangle} />
        <StatCard value={stats.scheduled} label="Scheduled Posts" tone="accent" icon={CalendarClock} />
        <StatCard value={stats.completed} label="Completed Tasks" tone="emerald" icon={CheckCircle2} />
        <StatCard
          value={<span className="text-lg">{stats.topPlatform}</span>}
          label={`Top Platform${stats.topCount ? ` (${stats.topCount} published)` : ""}`}
          tone="gray"
          icon={TrendingUp}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <SectionTitle>Tasks by Team Member</SectionTitle>
          <div className="h-56">
            <Bar data={teamChartData} options={barOptions("y")} />
          </div>
        </Card>
        <Card>
          <SectionTitle>Tasks by Client</SectionTitle>
          <div className="h-56">
            <Bar data={clientChartData} options={barOptions("y")} />
          </div>
        </Card>
      </div>

      <Card>
        <SectionTitle>Monthly Content Performance (tasks published per month)</SectionTitle>
        <div className="h-56">
          <Bar data={monthChartData} options={barOptions("x")} />
        </div>
      </Card>

      <Card id="task-form">
        <div className="mb-1 flex items-center justify-between">
          <SectionTitle>{editingId ? `Edit Task${form.title ? ` — ${form.title}` : ""}` : "Add Task"}</SectionTitle>
          {editingId && (
            <button type="button" onClick={cancelEdit} className="text-xs font-semibold text-gray-400 hover:text-primary-600">
              Cancel edit
            </button>
          )}
        </div>
        {!editingId && (
          <p className="-mt-2 mb-4 text-xs text-gray-400">
            Just the essentials to get it logged — add campaign, content, budget and payment details anytime by
            editing the task later.
          </p>
        )}
        <form onSubmit={handleSubmit}>
          <FormSubtitle>Basic Info</FormSubtitle>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Client / Brand Name">
              <Select value={form.client} onChange={(e) => set("client", e.target.value)}>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Campaign / Project Name">
              <Input value={form.campaign} onChange={(e) => set("campaign", e.target.value)} placeholder="e.g. Ramadan Offer Push" />
            </Field>
            <Field label="Platform">
              <Select value={form.platform} onChange={(e) => set("platform", e.target.value)}>
                {TASK_PLATFORM_OPTIONS.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </Select>
            </Field>
            <Field label="Task Type">
              <Select value={form.task_type} onChange={(e) => set("task_type", e.target.value)}>
                {TASK_TYPE_OPTIONS.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </Select>
            </Field>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Field label="Task Title">
              <Input value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. Eid carousel - new villa listings" />
            </Field>
            <Field label="Brief / Description">
              <Textarea value={form.brief} onChange={(e) => set("brief", e.target.value)} placeholder="Details of the task" />
            </Field>
          </div>

          <FormSubtitle>Assignment &amp; Timing</FormSubtitle>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Priority">
              <Select value={form.priority} onChange={(e) => set("priority", e.target.value)}>
                {PRIORITY_OPTIONS.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </Select>
            </Field>
            <Field label="Assigned To">
              <Input list="teamMembers" value={form.assigned_to} onChange={(e) => set("assigned_to", e.target.value)} placeholder="Team member name" />
              <datalist id="teamMembers">
                {assignedOptions.map((n) => (
                  <option key={n} value={n} />
                ))}
              </datalist>
            </Field>
            <Field label="Requested By">
              <Input value={form.requested_by} onChange={(e) => set("requested_by", e.target.value)} placeholder="e.g. CEO / Client name" />
            </Field>
            <Field label="Status">
              <Select value={form.status} onChange={(e) => set("status", e.target.value)}>
                {TASK_STATUS_OPTIONS.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </Select>
            </Field>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Start Date">
              <Input type="date" value={form.start_date} onChange={(e) => set("start_date", e.target.value)} />
            </Field>
            <Field label="Due Date">
              <Input type="date" value={form.due_date} onChange={(e) => set("due_date", e.target.value)} />
            </Field>
            <Field label="Publish Date & Time">
              <Input type="datetime-local" value={form.publish_at} onChange={(e) => set("publish_at", e.target.value)} />
            </Field>
            <Field label="Approval Required From">
              <Input value={form.approver} onChange={(e) => set("approver", e.target.value)} placeholder="e.g. CEO / Client" />
            </Field>
          </div>

          <button
            type="button"
            onClick={() => setShowAdvanced((v) => !v)}
            className="mt-5 flex w-full items-center justify-between rounded-lg border border-dashed border-border px-4 py-3 text-sm font-semibold text-primary-600 transition hover:border-primary-300 hover:bg-primary-50/50"
          >
            <span>
              {showAdvanced ? "Hide " : "Show "}content, links, budget &amp; payment details
              {!showAdvanced && <span className="ml-1.5 font-normal text-gray-400">(optional — add anytime)</span>}
            </span>
            <ChevronDown size={16} className={`transition-transform ${showAdvanced ? "rotate-180" : ""}`} />
          </button>

          <div className={showAdvanced ? "mt-1" : "hidden"}>
          <FormSubtitle>Content Details</FormSubtitle>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Content Pillar">
              <Select value={form.pillar} onChange={(e) => set("pillar", e.target.value)}>
                {CONTENT_PILLAR_OPTIONS.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </Select>
            </Field>
            <Field label="Content Format">
              <Input value={form.format} onChange={(e) => set("format", e.target.value)} placeholder="e.g. Image, Video, Text" />
            </Field>
            <Field label="Language">
              <Input value={form.language} onChange={(e) => set("language", e.target.value)} placeholder="e.g. English" />
            </Field>
            <Field label="Copy/Caption Status">
              <Select value={form.copy_status} onChange={(e) => set("copy_status", e.target.value)}>
                <option>Pending</option>
                <option>Drafted</option>
                <option>Approved</option>
              </Select>
            </Field>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Design Status">
              <Select value={form.design_status} onChange={(e) => set("design_status", e.target.value)}>
                <option>Pending</option>
                <option>Designing</option>
                <option>Review</option>
                <option>Revised</option>
                <option>Approved</option>
              </Select>
            </Field>
            <Field label="CTA">
              <Input value={form.cta} onChange={(e) => set("cta", e.target.value)} placeholder="e.g. Book a Viewing" />
            </Field>
            <Field label="Hashtags Added">
              <Input value={form.hashtags} onChange={(e) => set("hashtags", e.target.value)} placeholder="e.g. #DubaiRealEstate" />
            </Field>
            <Field label="Revision Count">
              <Input type="number" min={0} value={form.revisions} onChange={(e) => set("revisions", e.target.value)} />
            </Field>
          </div>

          <FormSubtitle>Links, Budget &amp; Performance</FormSubtitle>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Asset Link">
              <Input value={form.asset_link} onChange={(e) => set("asset_link", e.target.value)} placeholder="Design file / drive link" />
            </Field>
            <Field label="Post/Ad Link">
              <Input value={form.post_link} onChange={(e) => set("post_link", e.target.value)} placeholder="Live post / ad link" />
            </Field>
            <Field label="Budget">
              <Input type="number" min={0} value={form.budget} onChange={(e) => set("budget", e.target.value)} placeholder="0" />
            </Field>
            <Field label="KPI / Goal">
              <Input value={form.kpi} onChange={(e) => set("kpi", e.target.value)} placeholder="e.g. 50 leads" />
            </Field>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Field label="Results">
              <Input value={form.results} onChange={(e) => set("results", e.target.value)} placeholder="Actual outcome / metrics" />
            </Field>
            <Field label="Notes / Feedback">
              <Textarea value={form.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Any additional notes" />
            </Field>
          </div>

          <FormSubtitle>Payment</FormSubtitle>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Invoice / Payment Status">
              <Select value={form.invoice} onChange={(e) => set("invoice", e.target.value)}>
                {INVOICE_OPTIONS.map((i) => (
                  <option key={i}>{i}</option>
                ))}
              </Select>
            </Field>
          </div>
          </div>

          {error && (
            <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</div>
          )}

          <div className="mt-5 flex gap-3">
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : editingId ? "Update Task" : "Add Task"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => exportCsv("kreativefolio_tasks_log.csv", csvHeaders, tasks)}>
              Export CSV
            </Button>
          </div>
        </form>
      </Card>

      <Card>
        <SectionTitle>Task Log</SectionTitle>
        <TableScroll>
          <table className="w-full text-sm" style={{ minWidth: 2400 }}>
            <thead className="sticky top-0 bg-surface">
              <tr className="border-b border-border text-[10.5px] uppercase tracking-wide text-gray-400">
                {[
                  "Task ID", "Client", "Campaign", "Platform", "Task Type", "Task Title", "Brief", "Priority",
                  "Assigned To", "Requested By", "Start", "Due", "Status", "Pillar", "Format", "Language",
                  "Copy Status", "Design Status", "Approval From", "Publish", "CTA", "Hashtags", "Revisions",
                  "Asset Link", "Post Link", "Budget", "KPI/Goal", "Results", "Notes", "Invoice", "",
                ].map((h) => (
                  <th key={h} className="whitespace-nowrap px-3 py-2.5 text-left">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tasks.map((t) => (
                <tr key={t.id} className="border-b border-border last:border-0 hover:bg-primary-50/40">
                  <td className="px-3 py-2.5 whitespace-nowrap font-medium text-primary-600">{t.task_code}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">{t.client_name}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">{t.campaign}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">{t.platform}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">{t.task_type}</td>
                  <td className="px-3 py-2.5 max-w-[200px]">{t.title}</td>
                  <td className="px-3 py-2.5 max-w-[220px] text-xs text-gray-400">{t.brief}</td>
                  <td className="px-3 py-2.5">
                    <Badge className={priorityBadgeClasses(t.priority)}>{t.priority}</Badge>
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap">{t.assigned_to}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">{t.requested_by}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">{fmtDate(t.start_date)}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">{fmtDate(t.due_date)}</td>
                  <td className="px-3 py-2.5">
                    <Badge className={statusBadgeClasses(t.status)}>{t.status}</Badge>
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap">{t.pillar}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">{t.format}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">{t.language}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">{t.copy_status}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">{t.design_status}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">{t.approver}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    {t.publish_at ? String(t.publish_at).replace("T", " ").slice(0, 16) : ""}
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap">{t.cta}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">{t.hashtags}</td>
                  <td className="px-3 py-2.5">{t.revisions}</td>
                  <td className="px-3 py-2.5 max-w-[140px] truncate">{t.asset_link}</td>
                  <td className="px-3 py-2.5 max-w-[140px] truncate">{t.post_link}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">{t.budget ?? ""}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">{t.kpi}</td>
                  <td className="px-3 py-2.5 max-w-[160px]">{t.results}</td>
                  <td className="px-3 py-2.5 max-w-[160px] text-xs text-gray-400">{t.notes}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">{t.invoice}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    <button onClick={() => startEdit(t)} className="mr-3 text-xs font-semibold text-primary-600 hover:underline">
                      Edit
                    </button>
                    <button onClick={() => handleDelete(t.id)} className="text-xs font-semibold text-rose-500 hover:underline">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {tasks.length === 0 && <EmptyNote>No tasks logged yet — add your first task above.</EmptyNote>}
        </TableScroll>
      </Card>
    </div>
  );
}
