import { MinimalHeader } from "@/components/layout/MinimalHeader";

export default function CheckoutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <MinimalHeader
        stepTitle="Thanh toán an toàn"
        backHref="/cart"
        backLabel="Quay lại giỏ hàng"
      />
      <main className="flex-1 pb-12">{children}</main>
    </div>
  );
}
