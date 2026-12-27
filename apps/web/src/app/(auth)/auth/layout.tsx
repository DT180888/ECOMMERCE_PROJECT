import Link from "next/link";
import { ArrowLeft, Storefront } from "@phosphor-icons/react/dist/ssr";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <header className="border-b border-border bg-surface">
        <div className="store-container flex h-16 items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-fg">
            <span className="grid h-8 w-8 place-items-center rounded-md bg-primary text-white">
              <Storefront size={18} weight="bold" />
            </span>
            <span>
              Konbini<span className="text-primary">Transit</span>
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-fg-muted hover:text-primary"
          >
            <ArrowLeft size={16} />
            Quay lại cửa hàng
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-lg border border-border bg-surface p-6 sm:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
