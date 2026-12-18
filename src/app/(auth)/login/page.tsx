import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { sanitizeAuthRedirectPath } from "@/lib/auth-redirect";
import { getServerSessionContext } from "@/modules/auth/rbac";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign In",
  robots: { index: false, follow: false },
};

interface LoginPageProps {
  searchParams: Promise<{ redirect?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const [{ redirect: rawRedirect }, session] = await Promise.all([
    searchParams,
    getServerSessionContext(),
  ]);
  if (session) {
    redirect(sanitizeAuthRedirectPath(rawRedirect));
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2 border-b border-hairline pb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-champagne">
          Welcome Back
        </p>
        <h1 className="font-editorial text-3xl font-medium text-ink sm:text-[34px]">
          Sign In to Your Account
        </h1>
        <p className="text-xs leading-relaxed text-ink-secondary">
          Continue seamlessly with your saved bag, wishlist, and order history.
        </p>
      </div>
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
