export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function mondayISO(): string {
  const t = new Date();
  const day = (t.getDay() + 6) % 7;
  t.setDate(t.getDate() - day);
  return t.toISOString().slice(0, 10);
}

export function fmtDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso.slice(0, 10) + "T00:00:00");
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export const PLATFORM_OPTIONS = [
  "Instagram", "Facebook", "LinkedIn", "TikTok", "YouTube", "Twitter/X", "Google Ads", "Meta Ads",
];

export const TASK_PLATFORM_OPTIONS = [
  "Instagram", "Facebook", "LinkedIn", "TikTok", "YouTube", "Google Ads", "Meta Ads",
  "Website", "Email Marketing", "WhatsApp", "Other",
];

export const TASK_TYPE_OPTIONS = [
  "Static Post", "Carousel", "Reel", "Story", "Video Edit", "Caption Writing", "Ad Setup",
  "SEO", "Website Update", "Email Campaign", "Report", "Other",
];

export const TASK_STATUS_OPTIONS = [
  "Not Started", "In Progress", "Internal Review", "Client Review",
  "Revision Required", "Approved", "Scheduled", "Published", "Completed",
];

export const CONTENT_PILLAR_OPTIONS = [
  "Product", "Educational", "Brand Awareness", "Offer", "Testimonial",
  "Behind-the-Scenes", "Seasonal", "Engagement",
];

export const DAILY_STATUS_OPTIONS = ["Published", "Pending", "Scheduled", "In Progress"];

export const SEO_TYPE_OPTIONS = [
  "Backlinks", "Article Submission", "Citations", "Infographic", "Schema Markup", "On-Page", "Off-Page", "GEO",
];

export const SEO_STATUS_OPTIONS = ["Completed", "Pending", "In Progress"];

export const PRIORITY_OPTIONS = ["Medium", "High", "Low"];

export const INVOICE_OPTIONS = ["Not Required", "Pending", "Partially Paid", "Paid"];

export const AD_PLATFORM_OPTIONS = [
  "Google Ads", "Meta Ads", "TikTok Ads", "LinkedIn Ads", "Snapchat Ads", "X Ads", "Other",
];

export const AD_OBJECTIVE_OPTIONS = [
  "Leads", "Traffic", "Awareness", "Engagement", "Conversions", "App Installs", "Other",
];

export const AD_STATUS_OPTIONS = ["Active", "Paused", "Scheduled", "Completed"];

export function statusBadgeClasses(status: string): string {
  const s = status.toLowerCase();
  if (["published", "completed", "approved", "active"].includes(s)) return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (["pending", "revision required", "paused"].includes(s)) return "bg-rose-50 text-rose-700 border-rose-200";
  if (["scheduled", "client review", "internal review"].includes(s)) return "bg-accent-50 text-accent-600 border-accent-200";
  if (["in progress"].includes(s)) return "bg-primary-50 text-primary-600 border-primary-200";
  return "bg-gray-50 text-gray-500 border-gray-200";
}

export function priorityBadgeClasses(priority: string): string {
  if (priority === "High") return "bg-rose-50 text-rose-700 border-rose-200";
  if (priority === "Low") return "bg-emerald-50 text-emerald-700 border-emerald-200";
  return "bg-accent-50 text-accent-600 border-accent-200";
}

export function exportCsv<T extends object>(filename: string, headers: (keyof T & string)[], rows: T[]) {
  const csv = [headers.join(",")]
    .concat(
      rows.map((r) =>
        headers.map((h) => `"${String(r[h] ?? "").replace(/"/g, '""')}"`).join(",")
      )
    )
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}
