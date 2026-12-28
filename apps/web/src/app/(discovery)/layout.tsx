import { DesktopStoreHeader } from "@/components/layout/DesktopStoreHeader";
import { FloatingCartDock } from "@/components/layout/FloatingCartDock";
import { MobileBottomBar } from "@/components/layout/MobileBottomBar";
import { MobileDiscoveryHeader } from "@/components/layout/MobileDiscoveryHeader";
import { StoreFooter } from "@/components/layout/StoreFooter";

export default function DiscoveryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col pb-16 md:pb-0">
      <DesktopStoreHeader />
      <MobileDiscoveryHeader />
      <main className="flex-1">{children}</main>
      <div className="hidden md:block">
        <StoreFooter />
      </div>
      <FloatingCartDock />
      <MobileBottomBar />
    </div>
  );
}
