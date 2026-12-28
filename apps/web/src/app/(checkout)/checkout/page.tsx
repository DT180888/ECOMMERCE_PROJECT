import type { Metadata } from "next";
import { CheckoutWorkspace } from "@/features/checkout/components/CheckoutWorkspace";

export const metadata: Metadata = {
  title: "Thanh toán",
};

export default function CheckoutPage() {
  return <CheckoutWorkspace />;
}
