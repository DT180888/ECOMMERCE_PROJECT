import type { Metadata } from "next";
import {
  Be_Vietnam_Pro,
  Bricolage_Grotesque,
  JetBrains_Mono,
} from "next/font/google";
import { Providers } from "./providers";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "SạpMới — Thực phẩm Tươi FEFO & Nhu yếu phẩm Giao nhanh",
    template: "%s | SạpMới",
  },
  description:
    "Thực phẩm tươi sống, đồ uống lạnh và nhu yếu phẩm hằng ngày. Xuất kho chuẩn lô hạn dùng FEFO, giao hỏa tốc 30–60 phút, thanh toán SePay VietQR tức thì.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${bricolage.variable} ${beVietnamPro.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-bg font-sans text-fg antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
