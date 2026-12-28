import Link from "next/link";
import { ArrowLeft, Leaf } from "@phosphor-icons/react/dist/ssr";

export interface MinimalHeaderProps {
  stepTitle?: string;
  backHref?: string;
  backLabel?: string;
}

export function MinimalHeader({
  stepTitle,
  backHref = "/",
  backLabel = "Quay lại cửa hàng",
}: MinimalHeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-shell text-shell-fg">
      <div className="store-container flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-shell-fg"
          >
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent text-accent-fg">
              <Leaf size={17} weight="fill" />
            </span>
            <span className="font-display text-lg font-extrabold tracking-[-0.03em]">
              Sạp<span className="text-accent">Mới</span>
            </span>
          </Link>
          {stepTitle && (
            <>
              <span className="h-4 w-px bg-white/20" aria-hidden="true" />
              <span className="text-sm font-medium text-shell-muted">
                {stepTitle}
              </span>
            </>
          )}
        </div>

        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 rounded-full bg-shell-elevated px-3.5 py-1.5 text-xs font-semibold text-shell-fg transition-colors hover:bg-white/15"
        >
          <ArrowLeft size={14} weight="bold" />
          <span className="hidden sm:inline">{backLabel}</span>
          <span className="sm:hidden">Quay lại</span>
        </Link>
      </div>
    </header>
  );
}
