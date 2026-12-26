import * as React from "react";
import { CaretDown, Check, MagnifyingGlass, X } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { normalizeVi } from "@/lib/text";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export interface ComboboxOption {
  value: string;
  label: string;
  description?: string;
}

export interface ComboboxProps {
  id?: string;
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
  "aria-labelledby"?: string;
}

export function Combobox({
  id,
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
  "aria-labelledby": ariaLabelledBy,
}: ComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const [internalSearch, setInternalSearch] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState(0);
  const listId = React.useId();

  const isControlledSearch = onSearchChange !== undefined;
  const query = isControlledSearch ? (searchValue ?? "") : internalSearch;

  const filteredOptions = React.useMemo(() => {
    if (isControlledSearch || !query.trim()) return options;
    const q = normalizeVi(query);
    return options.filter(
      (o) =>
        normalizeVi(o.label).includes(q) ||
        (o.description && normalizeVi(o.description).includes(q)) ||
        normalizeVi(o.value).includes(q),
    );
  }, [options, query, isControlledSearch]);

  React.useEffect(() => {
    if (open) {
      const selectedIdx = filteredOptions.findIndex((o) => o.value === value);
      setActiveIndex(selectedIdx >= 0 ? selectedIdx : 0);
    }
  }, [open, filteredOptions, value]);

  React.useEffect(() => {
    if (!open) return;
    document
      .getElementById(`${listId}-opt-${activeIndex}`)
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open, listId]);

  const matchedOption = options.find((o) => o.value === value);
  const displayLabel = matchedOption?.label ?? selectedLabel ?? (value || "");
  const showClear = allowClear && Boolean(value) && !disabled;

  const selectOption = (opt: ComboboxOption) => {
    onChange(opt.value, opt);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div className={cn("relative flex w-full items-center", className)}>
        <PopoverTrigger asChild>
          <button
            id={id}
            type="button"
            disabled={disabled}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            aria-expanded={open}
            aria-haspopup="listbox"
            className={cn(
              "flex h-9 w-full items-center justify-between gap-2 rounded-md bg-surface-subtle px-3 text-left text-sm transition-colors cursor-pointer hover:bg-surface-hover focus-visible:outline-none focus-visible:bg-surface focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50",
              showClear && "pr-12",
              displayLabel ? "text-foreground" : "text-foreground-subtle",
            )}
          >
            <span className="min-w-0 flex-1 truncate">
              {displayLabel || placeholder}
            </span>
            {!showClear && (
              <CaretDown
                className="h-3.5 w-3.5 shrink-0 text-foreground-muted"
                aria-hidden="true"
              />
            )}
          </button>
        </PopoverTrigger>
        {showClear && (
          <div className="pointer-events-none absolute right-2 flex items-center gap-1">
            <button
              type="button"
              aria-label="Xóa lựa chọn"
              onClick={() => onChange("")}
              className="pointer-events-auto rounded-sm p-1 text-foreground-subtle transition-colors hover:bg-surface hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
            <CaretDown
              className="h-3.5 w-3.5 shrink-0 text-foreground-muted"
              aria-hidden="true"
            />
          </div>
        )}
      </div>

      <PopoverContent
        align="start"
        portaled={portaled}
        onClick={(e) => e.stopPropagation()}
        className="z-[75] w-[var(--radix-popover-trigger-width)] min-w-[240px] overflow-hidden p-0"
      >
        <div className="flex items-center gap-2 bg-surface-subtle/70 px-3 py-2.5">
          <MagnifyingGlass
            className="h-3.5 w-3.5 shrink-0 text-foreground-subtle"
            aria-hidden="true"
          />
          <input
            autoFocus
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={
              filteredOptions[activeIndex]
                ? `${listId}-opt-${activeIndex}`
                : undefined
            }
            value={query}
            onChange={(e) => {
              setActiveIndex(0);
              if (isControlledSearch) {
                onSearchChange(e.target.value);
              } else {
                setInternalSearch(e.target.value);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActiveIndex((prev) =>
                  filteredOptions.length === 0
                    ? 0
                    : (prev + 1) % filteredOptions.length,
                );
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActiveIndex((prev) =>
                  filteredOptions.length === 0
                    ? 0
                    : (prev - 1 + filteredOptions.length) %
                      filteredOptions.length,
                );
              } else if (e.key === "Enter" && filteredOptions[activeIndex]) {
                e.preventDefault();
                selectOption(filteredOptions[activeIndex]);
              }
            }}
            placeholder={searchPlaceholder}
            className="w-full bg-transparent text-xs text-foreground placeholder:text-foreground-subtle focus:outline-none"
          />
          <span className="sr-only" aria-live="polite">
            {filteredOptions.length} kết quả
          </span>
        </div>

        <div
          id={listId}
          role="listbox"
          aria-label={ariaLabel ?? searchPlaceholder}
          className="max-h-56 overflow-y-auto p-1.5"
        >
          {isLoading ? (
            <div className="py-5 text-center text-xs text-foreground-subtle">
              Đang tìm...
            </div>
          ) : filteredOptions.length === 0 ? (
            <div className="py-5 text-center text-xs text-foreground-subtle">
              {emptyMessage}
            </div>
          ) : (
            filteredOptions.map((opt, idx) => {
              const selected = opt.value === value;
              const active = idx === activeIndex;
              return (
                <button
                  key={opt.value}
                  id={`${listId}-opt-${idx}`}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => selectOption(opt)}
                  className={cn(
                    "flex w-full items-start justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer",
                    selected
                      ? "bg-primary-soft text-primary-ink"
                      : active
                        ? "bg-surface-subtle text-foreground"
                        : "hover:bg-surface-subtle",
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
                      weight="bold"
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
