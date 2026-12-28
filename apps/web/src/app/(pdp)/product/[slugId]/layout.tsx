import { DesktopStoreHeader } from "@/components/layout/DesktopStoreHeader";
import { MobileSubHeader } from "@/components/layout/MobileSubHeader";
import { StoreFooter } from "@/components/layout/StoreFooter";

export default function ProductDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <DesktopStoreHeader />
      <MobileSubHeader title="Chi tiết sản phẩm" />
      <main className="flex-1 pb-20 md:pb-0">{children}</main>
      <div className="hidden md:block">
        <StoreFooter />
      </div>
    </div>
  );
}
