import { requirePagePermission } from "@/modules/auth/rbac";
import { PERMISSIONS, roleHasPermission } from "@/modules/auth/permissions";
import { getWhatsAppAutomationOverview } from "@/modules/notifications/notifications.service";
import { WhatsAppConsole } from "@/components/admin/whatsapp-console";

export const dynamic = "force-dynamic";

export default async function AdminWhatsAppPage() {
  const actor = await requirePagePermission(PERMISSIONS.SUPPORT_READ, "/admin/whatsapp");
  const overview = await getWhatsAppAutomationOverview();
  const canConfigure = roleHasPermission(
    actor.roleCode,
    PERMISSIONS.SETTINGS_WRITE
  );
  const canOperateOrders = roleHasPermission(
    actor.roleCode,
    PERMISSIONS.ORDERS_FULFIL
  );

  return (
    <div className="space-y-6">
      <div className="border-b border-hairline pb-5">
        <h1 className="text-2xl font-semibold text-ink">
          WhatsApp &amp; Direct Dispatch
        </h1>
        <p className="text-xs text-ink-muted">
          Connected WhatsApp concierge number, scannable store chat QR, 1-click
          itemized order bill dispatch via WhatsApp Web (zero Cloud API setup
          required), and enquiry logs.
        </p>
      </div>
      <WhatsAppConsole
        initialData={overview}
        canConfigure={canConfigure}
        canOperateOrders={canOperateOrders}
      />
    </div>
  );
}
