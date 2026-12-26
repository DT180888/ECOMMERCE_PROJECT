import * as React from "react";
import { Funnel } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { Checkbox } from "../checkbox";
import { DatePicker } from "../date-picker";
import { Input } from "../input";
import { Popover, PopoverContent, PopoverTrigger } from "../popover";
import type { ColumnFilterConfig } from "./types";

export interface HeaderColumnFilterPopoverProps {
  filter: ColumnFilterConfig;
  title: string;
  filterValues?: Record<string, string | undefined>;
  onFilterChange?: (patch: Record<string, string | undefined>) => void;
  onResetFilter?: (keys: string[]) => void;
}

function getFilterKeys(filter: ColumnFilterConfig): string[] {
  if (filter.type === "number-range") return [filter.minKey, filter.maxKey];
  if (filter.type === "date-range") return [filter.fromKey, filter.toKey];
  return [filter.key];
}

function isFilterActive(
  filter: ColumnFilterConfig,
  values?: Record<string, string | undefined>,
): boolean {
  if (!values) return false;
  return getFilterKeys(filter).some((k) => Boolean(values[k]?.trim()));
}

export function HeaderColumnFilterPopover({
  filter,
  title,
  filterValues,
  onFilterChange,
  onResetFilter,
}: HeaderColumnFilterPopoverProps) {
  const [open, setOpen] = React.useState(false);
  const active = isFilterActive(filter, filterValues);

  if (!onFilterChange) return null;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`Lọc theo ${title}`}
          onClick={(e) => e.stopPropagation()}
          className={cn(
            "inline-flex h-6 w-6 items-center justify-center rounded-md transition-colors cursor-pointer",
            active
              ? "bg-primary-soft text-primary-ink"
              : "text-foreground-subtle hover:bg-surface hover:text-foreground",
          )}
        >
          <Funnel
            className="h-3.5 w-3.5"
            weight={active ? "fill" : "regular"}
            aria-hidden="true"
          />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        onClick={(e) => e.stopPropagation()}
        className="w-64 space-y-3 p-3.5"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-foreground">{title}</span>
          {active && onResetFilter && (
            <button
              type="button"
              onClick={() => {
                onResetFilter(getFilterKeys(filter));
                setOpen(false);
              }}
              className="text-[11px] font-medium text-primary hover:underline cursor-pointer"
            >
              Đặt lại
            </button>
          )}
        </div>

        {filter.type === "text" && (
          <Input
            autoFocus
            value={filterValues?.[filter.key] ?? ""}
            placeholder={filter.placeholder ?? `Tìm ${title.toLowerCase()}...`}
            onChange={(e) =>
              onFilterChange({ [filter.key]: e.target.value || undefined })
            }
          />
        )}

        {filter.type === "number-range" && (
          <div className="grid grid-cols-2 gap-2">
            <Input
              type="number"
              value={filterValues?.[filter.minKey] ?? ""}
              placeholder={filter.minPlaceholder ?? "Từ"}
              onChange={(e) =>
                onFilterChange({ [filter.minKey]: e.target.value || undefined })
              }
            />
            <Input
              type="number"
              value={filterValues?.[filter.maxKey] ?? ""}
              placeholder={filter.maxPlaceholder ?? "Đến"}
              onChange={(e) =>
                onFilterChange({ [filter.maxKey]: e.target.value || undefined })
              }
            />
          </div>
        )}

        {filter.type === "date-range" && (
          <div className="space-y-2">
            <DatePicker
              portaled={false}
              value={filterValues?.[filter.fromKey] ?? ""}
              max={filterValues?.[filter.toKey] || undefined}
              placeholder="Từ ngày"
              onChange={(val) =>
                onFilterChange({ [filter.fromKey]: val || undefined })
              }
            />
            <DatePicker
              portaled={false}
              value={filterValues?.[filter.toKey] ?? ""}
              min={filterValues?.[filter.fromKey] || undefined}
              placeholder="Đến ngày"
              onChange={(val) =>
                onFilterChange({ [filter.toKey]: val || undefined })
              }
            />
          </div>
        )}

        {filter.type === "select" && (
          <div className="max-h-52 space-y-1 overflow-y-auto">
            {filter.options.map((opt) => {
              const selected = filterValues?.[filter.key] === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    onFilterChange({
                      [filter.key]: selected ? undefined : opt.value,
                    });
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer",
                    selected
                      ? "bg-primary-soft font-semibold text-primary-ink"
                      : "text-foreground hover:bg-surface-subtle",
                  )}
                >
                  <span className="truncate">{opt.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {filter.type === "multi-select" && (
          <div className="max-h-52 space-y-1 overflow-y-auto">
            {filter.options.map((opt) => {
              const raw = filterValues?.[filter.key] ?? "";
              const parts = raw ? raw.split(",").filter(Boolean) : [];
              const checked = parts.includes(opt.value);
              return (
                <label
                  key={opt.value}
                  className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-foreground hover:bg-surface-subtle"
                >
                  <Checkbox
                    checked={checked}
                    onCheckedChange={(next) => {
                      const updated = next
                        ? [...parts, opt.value]
                        : parts.filter((x) => x !== opt.value);
                      onFilterChange({
                        [filter.key]:
                          updated.length > 0 ? updated.join(",") : undefined,
                      });
                    }}
                  />
                  <span className="truncate">{opt.label}</span>
                </label>
              );
            })}
          </div>
        )}

        <div className="flex justify-end pt-1">
          <Button variant="tonal" size="sm" onClick={() => setOpen(false)}>
            Đóng
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
