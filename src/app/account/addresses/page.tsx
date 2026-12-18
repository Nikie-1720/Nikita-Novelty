import { AddressesManager } from "@/components/account/addresses-manager";
import { requirePageSession } from "@/modules/auth/rbac";
import { listAddresses } from "@/modules/customers/customers.service";

export const dynamic = "force-dynamic";

export default async function AccountAddressesPage() {
  const session = await requirePageSession("/account/addresses");
  const addresses = await listAddresses(session.userId);

  return (
    <div className="space-y-8">
      <div className="space-y-1.5 border-b border-hairline pb-5">
        <h1 className="font-editorial text-3xl font-medium text-ink">
          Address Book
        </h1>
        <p className="text-sm text-ink-secondary">
          Save multiple delivery addresses for faster checkout.
        </p>
      </div>

      <AddressesManager initialAddresses={addresses} />
    </div>
  );
}
