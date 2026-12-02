import * as React from "react";
import { CaretDown, Check, MagnifyingGlass, X } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export interface ComboboxOption {
  value: string;
  label: string;
  description?: string;
}

export interface ComboboxProps {
  value: string;
  onChange: (value: string, option?: ComboboxOption) => void;
  options: ComboboxOption[];
  selectedLabel?: string;
  searchValue?: string;
  onSearchChange?: (search: string) => void;
  isLoading?: boolean;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  allowClear?: boolean;
  portaled?: boolean;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
}

export function Combobox({
  value,
  onChange,
  options,
  selectedLabel,
  searchValue,
  onSearchChange,
  isLoading = false,
  placeholder = "-- Chọn --",
  searchPlaceholder = "Tìm kiếm...",
  emptyMessage = "Không tìm thấy kết quả.",
  allowClear = false,
  portaled = true,
  disabled = false,
  className,
  "aria-label": ariaLabel,
}: ComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const [internalSearch, setInternalSearch] = React.useState("");

  const isControlledSearch = onSearchChange !== undefined;
  const query = isControlledSearch ? (searchValue ?? "") : internalSearch;

  const filteredOptions = React.useMemo(() => {
    if (isControlledSearch || !query.trim()) return options;
    const q = query.trim().toLowerCase();
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        (o.description && o.description.toLowerCase().includes(q)) ||
        o.value.toLowerCase().includes(q),
    );
  }, [options, query, isControlledSearch]);

  const matchedOption = options.find((o) => o.value === value);
  const displayLabel = matchedOption?.label ?? selectedLabel ?? (value || "");

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          aria-label={ariaLabel}
          className={cn(
            "flex h-9 sm:h-8 w-full items-center justify-between gap-2 rounded-sm border border-border-strong bg-surface px-3 text-left text-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
            displayLabel ? "text-foreground" : "text-foreground-subtle",
            className,
          )}
        >
          <span className="min-w-0 flex-1 truncate">
            {displayLabel || placeholder}
          </span>
          <span className="flex shrink-0 items-center gap-1">
            {allowClear && value && !disabled && (
              <span
                role="button"
                tabIndex={-1}
                aria-label="Xóa lựa chọn"
                onClick={(e) => {
                  e.stopPropagation();
                  onChange("");
                }}
                className="rounded p-0.5 text-foreground-subtle hover:bg-surface-hover hover:text-foreground"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </span>
            )}
            <CaretDown
              className="h-3.5 w-3.5 text-foreground-muted"
              aria-hidden="true"
            />
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        portaled={portaled}
        onClick={(e) => e.stopPropagation()}
        className="z-[70] w-[var(--radix-popover-trigger-width)] min-w-[240px] rounded-md p-0"
      >
        <div className="flex items-center gap-2 border-b border-border-subtle px-2.5 py-2">
          <MagnifyingGlass
            className="h-3.5 w-3.5 shrink-0 text-foreground-subtle"
            aria-hidden="true"
          />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              if (isControlledSearch) {
                onSearchChange(e.target.value);
              } else {
                setInternalSearch(e.target.value);
              }
            }}
            placeholder={searchPlaceholder}
            className="w-full bg-transparent text-xs text-foreground placeholder:text-foreground-subtle focus:outline-none"
          />
        </div>

        <div className="max-h-56 overflow-y-auto p-1">
          {isLoading ? (
            <div className="py-5 text-center text-xs text-foreground-subtle">
              Đang tìm...
            </div>
          ) : filteredOptions.length === 0 ? (
            <div className="py-5 text-center text-xs text-foreground-subtle">
              {emptyMessage}
            </div>
          ) : (
            filteredOptions.map((opt) => {
              const selected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    onChange(opt.value, opt);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-start justify-between gap-2 rounded-sm px-2 py-1.5 text-left text-xs transition-colors cursor-pointer hover:bg-surface-subtle",
                    selected && "bg-primary-soft/50 text-primary-ink",
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium text-foreground">
                      {opt.label}
                    </div>
                    {opt.description && (
                      <div className="truncate text-[11px] text-foreground-subtle">
                        {opt.description}
                      </div>
                    )}
                  </div>
                  {selected && (
                    <Check
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
