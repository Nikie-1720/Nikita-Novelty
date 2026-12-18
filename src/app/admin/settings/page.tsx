import { requirePagePermission } from "@/modules/auth/rbac";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { getAdminStoreSettings } from "@/modules/admin/admin-operations.service";
import { SettingsForm } from "@/components/admin/settings-form";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  await requirePagePermission(PERMISSIONS.SETTINGS_WRITE, "/admin/settings");
  const settings = await getAdminStoreSettings();

  return (
    <div className="space-y-6">
      <div className="border-b border-hairline pb-5">
        <h1 className="text-2xl font-semibold text-ink">Store Settings</h1>
        <p className="text-xs text-ink-muted">
          Configure brand identity, WhatsApp concierge number, shipping rules,
          and Cash on Delivery controls.
        </p>
      </div>
      <SettingsForm
        initialSettings={{
          brandName: settings.brandName,
          tagline: settings.tagline,
          supportEmail: settings.supportEmail,
          supportPhone: settings.supportPhone,
          whatsappNumber: settings.whatsappNumber,
          upiId: settings.upiId,
          upiPayeeName: settings.upiPayeeName,
          gstin: settings.gstin,
          codEnabled: settings.codEnabled,
          codMaxPaise: settings.codMaxPaise,
          flatShippingPaise: settings.flatShippingPaise,
          freeShippingThresholdPaise: settings.freeShippingThresholdPaise,
          taxInclusive: settings.taxInclusive,
          homepageConfig: (settings.homepageConfig ?? {}) as Record<
            string,
            string
          >,
        }}
      />
    </div>
  );
}
