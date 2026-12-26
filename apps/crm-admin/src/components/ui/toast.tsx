import {
  CheckCircle,
  Info,
  Warning,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { useToastStore } from "@/lib/toast";

export function Toaster() {
  const { items, dismiss, pause, resume } = useToastStore();

  if (items.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[80] flex max-w-sm flex-col gap-2">
      {items.map((item) => {
        const isError = item.tone === "error";
        return (
          <div
            key={item.id}
            role={isError ? "alert" : "status"}
            aria-live={isError ? "assertive" : "polite"}
            onMouseEnter={() => pause(item.id)}
            onMouseLeave={() => resume(item.id)}
            onFocus={() => pause(item.id)}
            onBlur={() => resume(item.id)}
            className={cn(
              "flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm shadow-popover",
              item.tone === "success" && "bg-surface text-foreground",
              item.tone === "error" && "bg-danger-bg text-danger",
              item.tone === "warning" && "bg-warning-bg text-warning",
              item.tone === "info" && "bg-surface text-foreground",
            )}
          >
            {item.tone === "success" && (
              <CheckCircle
                className="h-4 w-4 shrink-0 text-success"
                weight="fill"
                aria-hidden="true"
              />
            )}
            {item.tone === "error" && (
              <WarningCircle
                className="h-4 w-4 shrink-0 text-danger"
                weight="fill"
                aria-hidden="true"
              />
            )}
            {item.tone === "warning" && (
              <Warning
                className="h-4 w-4 shrink-0 text-warning"
                weight="fill"
                aria-hidden="true"
              />
            )}
            {item.tone === "info" && (
              <Info
                className="h-4 w-4 shrink-0 text-primary"
                weight="fill"
                aria-hidden="true"
              />
            )}
            <span className="flex-1 font-medium">{item.title}</span>
            <button
              type="button"
              onClick={() => dismiss(item.id)}
              aria-label="Đóng thông báo"
              className="rounded-md p-1 text-foreground-subtle hover:bg-surface-subtle hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
