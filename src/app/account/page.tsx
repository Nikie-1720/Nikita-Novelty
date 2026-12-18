import { ProfileForm } from "@/components/account/profile-form";
import { requirePageSession } from "@/modules/auth/rbac";
import { getCustomerProfile } from "@/modules/customers/customers.service";
import { formatInrFromPaise } from "@/lib/money";

export const dynamic = "force-dynamic";

export default async function AccountProfilePage() {
  const session = await requirePageSession("/account");
  const profile = await getCustomerProfile(session.userId);

  return (
    <div className="space-y-8">
      <div className="space-y-1.5 border-b border-hairline pb-5">
        <h1 className="font-editorial text-3xl font-medium text-ink">
          Profile &amp; Preferences
        </h1>
        <p className="text-sm text-ink-secondary">
          Manage your contact details and WhatsApp order update preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="border border-hairline bg-alabaster p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
            Total Orders
          </p>
          <p className="mt-1 tabular-nums font-editorial text-3xl font-medium text-ink">
            {profile.totalOrders}
          </p>
        </div>
        <div className="border border-hairline bg-alabaster p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
            Lifetime Spend
          </p>
          <p className="mt-1 tabular-nums font-editorial text-3xl font-medium text-ink">
            {formatInrFromPaise(profile.totalSpentPaise)}
          </p>
        </div>
      </div>

      <ProfileForm
        initialProfile={{
          name: profile.name,
          email: profile.email,
          phone: profile.phone,
          whatsappOptIn: profile.whatsappOptIn,
        }}
      />
    </div>
  );
}
