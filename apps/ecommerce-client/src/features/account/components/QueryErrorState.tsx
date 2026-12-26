import { ArrowClockwise, WarningCircle } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

export interface QueryErrorStateProps {
  title?: string;
  message?: string;
  onRetry: () => void;
  isRetrying?: boolean;
  className?: string;
}

export function QueryErrorState({
  title = "Không thể tải dữ liệu",
  message = "Đã có sự cố khi kết nối máy chủ. Vui lòng kiểm tra đường truyền và thử lại.",
  onRetry,
  isRetrying = false,
  className,
}: QueryErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-border bg-surface px-6 py-10 text-center shadow-card",
        className
      )}
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-danger-bg text-danger">
        <WarningCircle className="h-6 w-6" weight="duotone" aria-hidden="true" />
      </div>
      <h3 className="text-base font-semibold tracking-tight text-foreground">
        {title}
      </h3>
      <p className="mt-1 max-w-md text-sm text-foreground-muted">{message}</p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onRetry}
        disabled={isRetrying}
        className="mt-4"
      >
        <ArrowClockwise
          className={cn("h-4 w-4", isRetrying && "animate-spin")}
          aria-hidden="true"
        />
        {isRetrying ? "Đang thử lại..." : "Thử lại"}
      </Button>
    </div>
  );
}
