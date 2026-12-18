import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/auth/register-form";
import { getServerSessionContext } from "@/modules/auth/rbac";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Create Account",
  robots: { index: false, follow: false },
};

export default async function RegisterPage() {
  const session = await getServerSessionContext();
  if (session) {
    redirect("/account");
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2 border-b border-hairline pb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-champagne">
          Client Account
        </p>
        <h1 className="font-editorial text-3xl font-medium text-ink sm:text-[34px]">
          Create Your Account
        </h1>
        <p className="text-xs leading-relaxed text-ink-secondary">
          Save delivery addresses, bookmark trousseau organizers, and download invoices anytime.
        </p>
      </div>
      <RegisterForm />
    </div>
  );
}
