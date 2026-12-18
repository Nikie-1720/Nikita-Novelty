"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ForgotPasswordPage() {
  const [email, setEmail] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    await fetch("/api/auth/request-password-reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: email.trim(),
        redirectTo: "/reset-password",
      }),
    }).catch(() => null);

    setSubmitted(true);
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1.5 border-b border-hairline pb-4">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-champagne">
          Account Recovery
        </p>
        <h1 className="font-editorial text-3xl font-medium text-ink">
          Reset Password
        </h1>
      </div>

      {submitted ? (
        <div
          role="status"
          className="space-y-4 border border-hairline bg-alabaster p-5 text-sm text-ink-secondary"
        >
          <p>
            If an account exists for <strong>{email}</strong>, password reset
            instructions have been queued.
          </p>
          <Link
            href="/login"
            className="inline-block text-xs font-semibold uppercase tracking-[0.12em] text-ink underline underline-offset-4"
          >
            Return to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="forgot-email">Email Address</Label>
            <Input
              id="forgot-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          <Button type="submit" size="lg" className="w-full" isLoading={loading}>
            {loading ? "Sending..." : "Send Reset Link"}
          </Button>

          <p className="text-center text-xs text-ink-secondary">
            Remembered it?{" "}
            <Link
              href="/login"
              className="font-semibold text-ink underline underline-offset-4"
            >
              Sign In
            </Link>
          </p>
        </form>
      )}
    </div>
  );
}
