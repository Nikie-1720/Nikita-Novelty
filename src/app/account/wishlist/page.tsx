import { WishlistGrid } from "@/components/account/wishlist-grid";
import { requirePageSession } from "@/modules/auth/rbac";
import { getCustomerWishlist } from "@/modules/customers/customers.service";

export const dynamic = "force-dynamic";

export default async function AccountWishlistPage() {
  const session = await requirePageSession("/account/wishlist");
  const items = await getCustomerWishlist(session.userId);

  return (
    <div className="space-y-8">
      <div className="space-y-1.5 border-b border-hairline pb-5">
        <h1 className="font-editorial text-3xl font-medium text-ink">
          Saved Wishlist
        </h1>
        <p className="text-sm text-ink-secondary">
          Pieces you have curated for upcoming occasions.
        </p>
      </div>

      <WishlistGrid initialItems={items} />
    </div>
  );
}
