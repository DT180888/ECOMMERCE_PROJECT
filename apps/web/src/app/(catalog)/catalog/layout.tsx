import { Suspense } from "react";
import { DesktopStoreHeader } from "@/components/layout/DesktopStoreHeader";
import { MobileCatalogHeader } from "@/components/layout/MobileCatalogHeader";
import { StoreFooter } from "@/components/layout/StoreFooter";

export default function CatalogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <DesktopStoreHeader />
      <Suspense
        fallback={
          <div className="h-[57px] border-b border-border bg-surface md:hidden" />
        }
      >
        <MobileCatalogHeader />
      </Suspense>
      <main className="flex-1">{children}</main>
      <div className="hidden md:block">
        <StoreFooter />
      </div>
    </div>
  );
}
