import { DesktopStoreHeader } from "@/components/layout/DesktopStoreHeader";
import { MobileSubHeader } from "@/components/layout/MobileSubHeader";
import { StoreFooter } from "@/components/layout/StoreFooter";

export default function CartLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <DesktopStoreHeader />
      <MobileSubHeader title="Giỏ hàng" backHref="/catalog" showCart={false} />
      <main className="flex-1 pb-28 md:pb-12">{children}</main>
      <div className="hidden md:block">
        <StoreFooter />
      </div>
    </div>
  );
}
