"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { api, apiErrorMessage } from "@/lib/api";
import { Badge, Button, Card, Field, Input, SectionTitle } from "@/components/ui";

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();

  const [fullName, setFullName] = useState(user?.full_name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  if (!user) return null;

  async function handleProfileSubmit(e: React.FormEvent) {
    e.preventDefault();
    setProfileError("");
    setProfileSuccess("");
    setSavingProfile(true);
    try {
      await api.patch("/api/auth/me/", { full_name: fullName.trim(), phone: phone.trim(), email: email.trim() });
      await refreshUser();
      setProfileSuccess("Profile updated.");
    } catch (err) {
      setProfileError(apiErrorMessage(err, "Could not update your profile."));
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");
    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirmation do not match.");
      return;
    }
    setSavingPassword(true);
    try {
      await api.post("/api/auth/change-password/", {
        current_password: currentPassword,
        new_password: newPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordSuccess("Password updated.");
    } catch (err) {
      setPasswordError(apiErrorMessage(err, "Could not update your password."));
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-primary-600">My Profile</h1>
        <p className="text-sm text-gray-500">Update your personal details and password.</p>
      </div>

      <Card>
        <div className="mb-4 flex items-center justify-between">
          <SectionTitle>Profile Info</SectionTitle>
          <Badge
            className={
              user.role === "manager"
                ? "border-accent-200 bg-accent-50 text-accent-600"
                : "border-primary-200 bg-primary-50 text-primary-600"
            }
          >
            {user.role === "manager" ? "Manager" : "Digital Marketer"}
          </Badge>
        </div>
        <form onSubmit={handleProfileSubmit} className="space-y-4">
          <Field label="Full Name">
            <Input required value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </Field>
          <Field label="Phone">
            <Input required value={phone} onChange={(e) => setPhone(e.target.value)} />
          </Field>
          <Field label="Email Address">
            <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>

          {profileError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-600">{profileError}</div>
          )}
          {profileSuccess && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
              {profileSuccess}
            </div>
          )}

          <Button type="submit" disabled={savingProfile}>
            {savingProfile ? "Saving…" : "Save Changes"}
          </Button>
        </form>
      </Card>

      <Card>
        <SectionTitle>Change Password</SectionTitle>
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <Field label="Current Password">
            <Input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </Field>
          <Field label="New Password">
            <Input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </Field>
          <Field label="Confirm New Password">
            <Input
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </Field>

          {passwordError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-600">{passwordError}</div>
          )}
          {passwordSuccess && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
              {passwordSuccess}
            </div>
          )}

          <Button type="submit" disabled={savingPassword}>
            {savingPassword ? "Updating…" : "Update Password"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
