"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { api, apiErrorMessage } from "@/lib/api";
import { Button, Input } from "@/components/ui";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post("/api/auth/password-reset/", { email });
      setSent(true);
    } catch (err) {
      setError(apiErrorMessage(err, "Could not send the reset email. Please try again."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center gap-4 text-center">
          <Image src="/logo-white.png" alt="Kreativefolio" width={200} height={40} priority />
          <div>
            <h1 className="text-xl font-semibold text-white">Reset your password</h1>
            <p className="mt-1 text-sm text-primary-200">We&apos;ll email you a link to set a new one</p>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-8 shadow-2xl">
          {sent ? (
            <div className="space-y-4 text-center">
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                If an account exists for <strong>{email}</strong>, a password reset link has been sent. Check your
                inbox (and spam folder).
              </div>
              <Link href="/login" className="inline-block text-sm font-semibold text-primary-600 hover:underline">
                Back to sign in
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                Email address
              </label>
              <Input
                type="email"
                required
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@kreativefolio.com"
              />

              {error && (
                <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-600">
                  {error}
                </div>
              )}

              <Button type="submit" disabled={loading} className="mt-6 w-full">
                {loading ? "Sending…" : "Send Reset Link"}
              </Button>

              <p className="mt-6 text-center text-sm text-gray-500">
                <Link href="/login" className="font-semibold text-primary-600 hover:underline">
                  Back to sign in
                </Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
