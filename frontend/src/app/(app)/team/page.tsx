"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { api, apiErrorMessage } from "@/lib/api";
import { Role, Task, User } from "@/lib/types";
import { useAuth } from "@/lib/auth-context";
import { Badge, Button, Card, EmptyNote, Field, Input, SectionTitle, Select, Spinner, TableScroll } from "@/components/ui";

const emptyEmployeeForm = { full_name: "", phone: "", email: "", password: "", role: "marketer" as Role };

export default function TeamPage() {
  const { user: currentUser } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [employeeForm, setEmployeeForm] = useState(emptyEmployeeForm);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  useEffect(() => {
    if (currentUser && currentUser.role !== "manager") {
      router.replace("/dashboard");
    }
  }, [currentUser, router]);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [usersRes, tasksRes] = await Promise.all([
          api.get<User[]>("/api/auth/users/"),
          api.get<Task[]>("/api/tasks/"),
        ]);
        setUsers(usersRes.data);
        setTasks(tasksRes.data);
      } catch (err) {
        setError(apiErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const taskCounts = useMemo(() => {
    const counts: Record<number, number> = {};
    tasks.forEach((t) => {
      counts[t.owner] = (counts[t.owner] || 0) + 1;
    });
    return counts;
  }, [tasks]);

  async function handleCreateEmployee(e: React.FormEvent) {
    e.preventDefault();
    setCreateError("");
    setCreating(true);
    try {
      const res = await api.post<User>("/api/auth/users/", employeeForm);
      setUsers((prev) => [res.data, ...prev]);
      setEmployeeForm(emptyEmployeeForm);
    } catch (err) {
      setCreateError(apiErrorMessage(err, "Could not create this account."));
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this employee's account? This cannot be undone.")) return;
    try {
      await api.delete(`/api/auth/users/${id}/`);
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch (err) {
      alert(apiErrorMessage(err, "Could not delete this user."));
    }
  }

  if (!currentUser || currentUser.role !== "manager") return null;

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
        <h1 className="text-2xl font-bold text-primary-600">Team &amp; Admin</h1>
        <p className="text-sm text-gray-500">
          Every account signed up to the Digital Marketing tracker. As Manager you can review and remove accounts.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</div>
      )}

      <Card>
        <SectionTitle>Add Employee</SectionTitle>
        <p className="-mt-3 mb-4 text-xs text-gray-400">
          Accounts you create here skip the referral / invite code — the employee can sign in right away.
        </p>
        <form onSubmit={handleCreateEmployee}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <Field label="Full Name">
              <Input
                required
                value={employeeForm.full_name}
                onChange={(e) => setEmployeeForm({ ...employeeForm, full_name: e.target.value })}
              />
            </Field>
            <Field label="Phone">
              <Input
                required
                value={employeeForm.phone}
                onChange={(e) => setEmployeeForm({ ...employeeForm, phone: e.target.value })}
              />
            </Field>
            <Field label="Email">
              <Input
                type="email"
                required
                value={employeeForm.email}
                onChange={(e) => setEmployeeForm({ ...employeeForm, email: e.target.value })}
              />
            </Field>
            <Field label="Password">
              <Input
                type="password"
                required
                minLength={8}
                value={employeeForm.password}
                onChange={(e) => setEmployeeForm({ ...employeeForm, password: e.target.value })}
              />
            </Field>
            <Field label="Role">
              <Select
                value={employeeForm.role}
                onChange={(e) => setEmployeeForm({ ...employeeForm, role: e.target.value as Role })}
              >
                <option value="marketer">Digital Marketer</option>
                <option value="manager">Manager</option>
              </Select>
            </Field>
          </div>
          {createError && (
            <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-600">
              {createError}
            </div>
          )}
          <Button type="submit" disabled={creating} className="mt-4">
            {creating ? "Creating…" : "Create Account"}
          </Button>
        </form>
      </Card>

      <Card>
        <SectionTitle>Employees ({users.length})</SectionTitle>
        <TableScroll>
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-surface">
              <tr className="border-b border-border text-[10.5px] uppercase tracking-wide text-gray-400">
                <th className="px-3 py-2.5 text-left">Name</th>
                <th className="px-3 py-2.5 text-left">Email</th>
                <th className="px-3 py-2.5 text-left">Phone</th>
                <th className="px-3 py-2.5 text-left">Role</th>
                <th className="px-3 py-2.5 text-left">Tasks</th>
                <th className="px-3 py-2.5 text-left">Joined</th>
                <th className="px-3 py-2.5 text-left">Last Login</th>
                <th className="px-3 py-2.5"></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-border last:border-0 hover:bg-primary-50/40">
                  <td className="px-3 py-2.5 font-medium text-primary-600">
                    {u.full_name} {u.id === currentUser.id && <span className="text-xs text-gray-400">(you)</span>}
                  </td>
                  <td className="px-3 py-2.5">{u.email}</td>
                  <td className="px-3 py-2.5">{u.phone}</td>
                  <td className="px-3 py-2.5">
                    <Badge
                      className={
                        u.role === "manager"
                          ? "border-accent-200 bg-accent-50 text-accent-600"
                          : "border-primary-200 bg-primary-50 text-primary-600"
                      }
                    >
                      {u.role === "manager" ? "Manager" : "Digital Marketer"}
                    </Badge>
                  </td>
                  <td className="px-3 py-2.5">{taskCounts[u.id] || 0}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">{new Date(u.date_joined).toLocaleDateString("en-GB")}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    {u.last_login ? new Date(u.last_login).toLocaleString("en-GB") : "Never"}
                  </td>
                  <td className="px-3 py-2.5">
                    {u.id !== currentUser.id && (
                      <button
                        onClick={() => handleDelete(u.id)}
                        className="text-xs font-semibold text-rose-500 hover:underline"
                      >
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {users.length === 0 && <EmptyNote>No employees found.</EmptyNote>}
        </TableScroll>
      </Card>
    </div>
  );
}
