import { StoreHeader } from "@/components/layout/StoreHeader";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { MobileBottomBar } from "@/components/layout/MobileBottomBar";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col pb-16 md:pb-0">
      <StoreHeader />
      <main className="flex-1">{children}</main>
      <StoreFooter />
      <MobileBottomBar />
    </div>
  );
}
