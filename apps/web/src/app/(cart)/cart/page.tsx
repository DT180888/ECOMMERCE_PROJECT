import type { Metadata } from "next";
import { CartWorkspace } from "@/features/cart/components/CartWorkspace";

export const metadata: Metadata = {
  title: "Giỏ hàng",
};

export default function CartPage() {
  return <CartWorkspace />;
}
