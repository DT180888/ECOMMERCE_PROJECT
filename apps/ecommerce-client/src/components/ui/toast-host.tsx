import { CheckCircle, Info, WarningCircle, X } from "@phosphor-icons/react";
import { useToastStore } from "@/lib/toast";
import { cn } from "@/lib/cn";

export function ToastHost() {
  const { items, dismiss } = useToastStore();
  if (items.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-5 right-5 z-[100] flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
    >
      {items.map((item) => (
        <div
          key={item.id}
          role="status"
          className={cn(
            "pointer-events-auto flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm shadow-popover animate-in fade-in slide-in-from-bottom-2",
            item.variant === "success" &&
              "border-success-border bg-surface text-foreground",
            item.variant === "error" &&
              "border-danger-border bg-surface text-foreground",
            item.variant === "default" &&
              "border-border bg-surface text-foreground"
          )}
        >
          {item.variant === "success" ? (
            <CheckCircle
              className="mt-0.5 h-[18px] w-[18px] shrink-0 text-success"
              weight="fill"
              aria-hidden="true"
            />
          ) : item.variant === "error" ? (
            <WarningCircle
              className="mt-0.5 h-[18px] w-[18px] shrink-0 text-danger"
              weight="fill"
              aria-hidden="true"
            />
          ) : (
            <Info
              className="mt-0.5 h-[18px] w-[18px] shrink-0 text-foreground-muted"
              weight="fill"
              aria-hidden="true"
            />
          )}
          <span className="flex-1 leading-snug">{item.message}</span>
          <button
            type="button"
            aria-label="Đóng thông báo"
            onClick={() => dismiss(item.id)}
            className="text-foreground-subtle hover:text-foreground cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
