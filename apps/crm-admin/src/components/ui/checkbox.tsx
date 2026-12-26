import * as React from "react";
import { Check } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";

export interface CheckboxProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

export const Checkbox = React.forwardRef<HTMLButtonElement, CheckboxProps>(
  ({ className, checked = false, onCheckedChange, disabled, onClick, ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      role="checkbox"
      aria-checked={checked}
      data-state={checked ? "checked" : "unchecked"}
      disabled={disabled}
      onClick={(e) => {
        onClick?.(e);
        if (!disabled) {
          onCheckedChange?.(!checked);
        }
      }}
      className={cn(
        "inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] bg-surface-subtle transition-colors cursor-pointer hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50",
        checked && "bg-primary text-primary-foreground hover:bg-primary-hover",
        className,
      )}
      {...props}
    >
      {checked && <Check className="h-3 w-3" weight="bold" aria-hidden="true" />}
    </button>
  ),
);
Checkbox.displayName = "Checkbox";
