export type Role = "marketer" | "manager";

export interface User {
  id: number;
  email: string;
  full_name: string;
  phone: string;
  role: Role;
  is_active: boolean;
  date_joined: string;
  last_login: string | null;
}

export interface Client {
  id: number;
  name: string;
  created_at: string;
}

export interface Target {
  id: number;
  client: number;
  client_name: string;
  platform: string;
  target: number;
  notes: string;
  updated_at: string;
}

export type DailyStatus = "Published" | "Pending" | "Scheduled" | "In Progress";

export interface DailyEntry {
  id: number;
  date: string;
  client: number;
  client_name: string;
  platform: string;
  description: string;
  status: DailyStatus;
  link: string;
  notes: string;
  owner: number;
  owner_name: string;
  created_at: string;
}

export type SeoStatus = "Completed" | "Pending" | "In Progress";

export interface SeoEntry {
  id: number;
  date: string;
  client: number;
  client_name: string;
  seo_type: string;
  qty: number;
  description: string;
  status: SeoStatus;
  link: string;
  notes: string;
  owner: number;
  owner_name: string;
  created_at: string;
}

export type Priority = "High" | "Medium" | "Low";
export type Invoice = "Not Required" | "Pending" | "Partially Paid" | "Paid";

export interface Task {
  id: number;
  task_code: string;
  client: number;
  client_name: string;
  campaign: string;
  platform: string;
  task_type: string;
  title: string;
  brief: string;
  priority: Priority;
  assigned_to: string;
  requested_by: string;
  start_date: string | null;
  due_date: string | null;
  status: string;
  pillar: string;
  format: string;
  language: string;
  copy_status: string;
  design_status: string;
  approver: string;
  publish_at: string | null;
  cta: string;
  hashtags: string;
  revisions: number;
  asset_link: string;
  post_link: string;
  budget: number | null;
  kpi: string;
  results: string;
  notes: string;
  invoice: Invoice;
  owner: number;
  owner_name: string;
  created_at: string;
  updated_at: string;
}

export type AdStatus = "Active" | "Paused" | "Scheduled" | "Completed";

export interface AdCampaign {
  id: number;
  client: number;
  client_name: string;
  platform: string;
  campaign_name: string;
  objective: string;
  status: AdStatus;
  start_date: string | null;
  end_date: string | null;
  budget: number | null;
  amount_spent: number;
  leads: number;
  link: string;
  notes: string;
  owner: number;
  owner_name: string;
  created_at: string;
  updated_at: string;
}
