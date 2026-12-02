import * as React from "react";
import { Funnel } from "@phosphor-icons/react";
import { Button } from "../button";
import { Checkbox } from "../checkbox";
import { DatePicker } from "../date-picker";
import { Input } from "../input";
import { Popover, PopoverContent, PopoverTrigger } from "../popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../select";
import { cn } from "@/lib/cn";
import type { ColumnFilterConfig } from "./types";

const ALL_OPTION_VALUE = "__all__";

export interface HeaderColumnFilterPopoverProps {
  filter: ColumnFilterConfig;
  title: string;
  filterValues?: Record<string, string | undefined>;
  onFilterChange?: (patch: Record<string, string | undefined>) => void;
  onResetFilter?: (keys: string[]) => void;
}

/**
 * Reusable Popover for Column Filters in TableHead or Toolbar
 */
export function HeaderColumnFilterPopover({
  filter,
  title,
  filterValues = {},
  onFilterChange,
  onResetFilter,
}: HeaderColumnFilterPopoverProps) {
  const [open, setOpen] = React.useState(false);
  const [optionSearch, setOptionSearch] = React.useState("");

  const filterKeys = React.useMemo(() => {
    switch (filter.type) {
      case "text":
      case "select":
      case "multi-select":
        return [filter.paramKey];
      case "number-range":
        return [filter.minParamKey, filter.maxParamKey];
      case "date-range":
        return [filter.fromParamKey, filter.toParamKey];
    }
  }, [filter]);

  const hasActiveValue = React.useMemo(() => {
    return filterKeys.some((k) => {
      const val = filterValues[k];
      return val !== undefined && val !== "";
    });
  }, [filterKeys, filterValues]);

  const [draft, setDraft] = React.useState<Record<string, string>>({});

  React.useEffect(() => {
    if (open) {
      const init: Record<string, string> = {};
      filterKeys.forEach((k) => {
        init[k] = filterValues[k] ?? "";
      });
      setDraft(init);
      setOptionSearch("");
    }
  }, [open, filterKeys, filterValues]);

  const handleApply = () => {
    if (!onFilterChange) return;
    const patch: Record<string, string | undefined> = {};
    filterKeys.forEach((k) => {
      const v = draft[k]?.trim();
      patch[k] = v || undefined;
    });
    onFilterChange(patch);
    setOpen(false);
  };

  const handleReset = () => {
    if (onResetFilter) {
      onResetFilter(filterKeys);
    } else if (onFilterChange) {
      const patch: Record<string, string | undefined> = {};
      filterKeys.forEach((k) => {
        patch[k] = undefined;
      });
      onFilterChange(patch);
    }
    setOpen(false);
  };

  const popoverTitle = filter.label || title || "Lọc cột";

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          onClick={(e) => e.stopPropagation()}
          className={cn(
            "ml-1 inline-flex h-6 w-6 items-center justify-center rounded transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
            hasActiveValue
              ? "bg-primary-soft text-primary font-semibold"
              : "text-foreground-subtle hover:bg-surface-hover hover:text-foreground",
          )}
          aria-label={`Lọc ${popoverTitle}`}
          title={`Lọc ${popoverTitle}`}
        >
          <Funnel
            className="h-3.5 w-3.5"
            weight={hasActiveValue ? "fill" : "regular"}
            aria-hidden="true"
          />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === "Enter" && filter.type !== "multi-select") {
            e.preventDefault();
            handleApply();
          }
        }}
        className="w-72 rounded-lg"
      >
          <div className="mb-2.5 flex items-center justify-between border-b border-border pb-2">
            <span className="text-xs font-semibold text-foreground">
              Lọc theo: {popoverTitle}
            </span>
            {hasActiveValue && (
              <span className="rounded bg-primary-soft px-1.5 py-0.5 text-[10px] font-medium text-primary">
                Đang bật
              </span>
            )}
          </div>

          <div className="space-y-2.5">
            {filter.type === "text" && (
              <div>
                <Input
                  autoFocus
                  placeholder={
                    filter.placeholder ?? `Nhập ${popoverTitle.toLowerCase()}...`
                  }
                  value={draft[filter.paramKey] ?? ""}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      [filter.paramKey]: e.target.value,
                    }))
                  }
                  className="h-8 text-xs"
                />
              </div>
            )}

            {filter.type === "number-range" && (
              <div className="space-y-1.5">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-[11px] text-foreground-subtle">
                      Tối thiểu {filter.unit ? `(${filter.unit})` : ""}
                    </label>
                    <Input
                      type="number"
                      autoFocus
                      placeholder={filter.minPlaceholder ?? "Từ"}
                      value={draft[filter.minParamKey] ?? ""}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          [filter.minParamKey]: e.target.value,
                        }))
                      }
                      className="h-8 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-foreground-subtle">
                      Tối đa {filter.unit ? `(${filter.unit})` : ""}
                    </label>
                    <Input
                      type="number"
                      placeholder={filter.maxPlaceholder ?? "Đến"}
                      value={draft[filter.maxParamKey] ?? ""}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          [filter.maxParamKey]: e.target.value,
                        }))
                      }
                      className="h-8 text-xs"
                    />
                  </div>
                </div>
              </div>
            )}

            {filter.type === "date-range" && (
              <div className="space-y-1.5">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] text-foreground-subtle">
                      Từ ngày
                    </label>
                    <DatePicker
                      value={draft[filter.fromParamKey] ?? ""}
                      max={draft[filter.toParamKey] || undefined}
                      onChange={(next) =>
                        setDraft((prev) => ({
                          ...prev,
                          [filter.fromParamKey]: next,
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-foreground-subtle">
                      Đến ngày
                    </label>
                    <DatePicker
                      value={draft[filter.toParamKey] ?? ""}
                      min={draft[filter.fromParamKey] || undefined}
                      onChange={(next) =>
                        setDraft((prev) => ({
                          ...prev,
                          [filter.toParamKey]: next,
                        }))
                      }
                    />
                  </div>
                </div>
              </div>
            )}

            {filter.type === "select" && (
              <div>
                <Select
                  value={draft[filter.paramKey] || ALL_OPTION_VALUE}
                  onValueChange={(v) =>
                    setDraft((prev) => ({
                      ...prev,
                      [filter.paramKey]: v === ALL_OPTION_VALUE ? "" : v,
                    }))
                  }
                >
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue placeholder={filter.placeholder ?? "Tất cả"} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ALL_OPTION_VALUE}>
                      {filter.placeholder ?? "Tất cả"}
                    </SelectItem>
                    {filter.options.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {filter.type === "multi-select" && (
              <div className="space-y-2">
                {filter.options.length > 5 && (
                  <Input
                    placeholder="Tìm tùy chọn..."
                    value={optionSearch}
                    onChange={(e) => setOptionSearch(e.target.value)}
                    className="h-7 text-xs"
                  />
                )}
                <div className="max-h-44 space-y-1 overflow-y-auto pr-1">
                  {filter.options
                    .filter(
                      (opt) =>
                        !optionSearch ||
                        opt.label
                          .toLowerCase()
                          .includes(optionSearch.toLowerCase()),
                    )
                    .map((opt) => {
                      const delimiter = filter.delimiter ?? ",";
                      const currentSelected = (draft[filter.paramKey] ?? "")
                        .split(delimiter)
                        .map((s) => s.trim())
                        .filter(Boolean);
                      const isChecked = currentSelected.includes(opt.value);

                      return (
                        <label
                          key={opt.value}
                          className="flex items-center gap-2 rounded px-1.5 py-1 text-xs text-foreground hover:bg-surface-hover cursor-pointer"
                        >
                          <Checkbox
                            checked={isChecked}
                            onCheckedChange={(checked) => {
                              let updated: string[];
                              if (checked) {
                                updated = [...currentSelected, opt.value];
                              } else {
                                updated = currentSelected.filter(
                                  (v) => v !== opt.value,
                                );
                              }
                              setDraft((prev) => ({
                                ...prev,
                                [filter.paramKey]: updated.join(delimiter),
                              }));
                            }}
                          />
                          <span className="truncate">{opt.label}</span>
                        </label>
                      );
                    })}
                </div>
              </div>
            )}
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleReset}
              disabled={
                !hasActiveValue && Object.values(draft).every((v) => !v)
              }
              className="text-xs"
            >
              Đặt lại
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleApply}
              className="text-xs"
            >
              Áp dụng
            </Button>
          </div>
        </PopoverContent>
    </Popover>
  );
}
