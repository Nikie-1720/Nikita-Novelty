"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useIsHydrated } from "@/lib/use-is-hydrated";
import { sanitizeAuthRedirectPath } from "@/lib/auth-redirect";
import { signUp } from "@/modules/auth/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = sanitizeAuthRedirectPath(searchParams.get("redirect"));
  const hydrated = useIsHydrated();

  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError("Full name must be at least 2 characters.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    const { error: authError } = await signUp.email({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
    });

    if (authError) {
      setError(authError.message || "Unable to create account.");
      setLoading(false);
      return;
    }

    // Initialize customer profile & merge any guest cart
    await Promise.allSettled([
      fetch("/api/v1/account/profile"),
      fetch("/api/v1/cart"),
    ]);

    router.push(redirectTo);
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="register-name">Full Name</Label>
        <Input
          id="register-name"
          type="text"
          autoComplete="name"
          required
          minLength={2}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your full name"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="register-email">Email Address</Label>
        <Input
          id="register-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="register-password">Password (min 8 characters)</Label>
        <PasswordInput
          id="register-password"
          autoComplete="new-password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 8 characters"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="register-confirm">Confirm Password</Label>
        <PasswordInput
          id="register-confirm"
          autoComplete="new-password"
          required
          minLength={8}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Re-enter your password"
        />
      </div>

      {error ? (
        <div
          role="alert"
          className="border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-xs text-danger"
        >
          {error}
        </div>
      ) : null}

      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={!hydrated || loading}
        isLoading={loading}
      >
        {loading ? "Creating Account..." : "Create Account"}
      </Button>

      <p className="pt-2 text-center text-xs text-ink-secondary">
        Already have an account?{" "}
        <Link
          href={
            redirectTo !== "/account"
              ? `/login?redirect=${encodeURIComponent(redirectTo)}`
              : "/login"
          }
          className="font-semibold text-ink underline underline-offset-4"
        >
          Sign In
        </Link>
      </p>
    </form>
  );
}
