import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { MarketplaceHome } from "@/features/home/MarketplaceHome";

export default function HomePage() {
  return (
    <StorefrontShell>
      <MarketplaceHome />
    </StorefrontShell>
  );
}
