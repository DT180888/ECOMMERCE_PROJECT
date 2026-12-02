import { CheckCircle, Info, WarningCircle, X } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { useToastStore } from "@/lib/toast";

export function Toaster() {
  const { items, dismiss } = useToastStore();

  if (items.length === 0) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-[60] flex max-w-sm flex-col gap-2"
    >
      {items.map((item) => (
        <div
          key={item.id}
          className={cn(
            "flex items-center gap-2.5 rounded-md border bg-surface px-3.5 py-2.5 text-sm shadow-popover",
            item.tone === "success" && "border-success-border",
            item.tone === "error" && "border-danger-border",
            item.tone === "info" && "border-border-strong",
          )}
        >
          {item.tone === "success" && (
            <CheckCircle className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
          )}
          {item.tone === "error" && (
            <WarningCircle className="h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
          )}
          {item.tone === "info" && (
            <Info className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          )}
          <span className="flex-1 text-foreground">{item.title}</span>
          <button
            type="button"
            onClick={() => dismiss(item.id)}
            aria-label="Đóng thông báo"
            className="rounded p-1 text-foreground-subtle hover:bg-surface-subtle hover:text-foreground cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
