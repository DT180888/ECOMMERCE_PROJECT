import * as React from "react";
import {
  CalendarBlank,
  CaretLeft,
  CaretRight,
  Clock,
  X,
} from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

const WEEKDAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function toIsoDate(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function parseValue(val?: string): {
  dateStr: string;
  hours: string;
  minutes: string;
  dateObj: Date | null;
} {
  if (!val) {
    return { dateStr: "", hours: "00", minutes: "00", dateObj: null };
  }
  const [datePart, timePart] = val.split("T");
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(datePart ?? "");
  if (!match) {
    return { dateStr: "", hours: "00", minutes: "00", dateObj: null };
  }
  const y = Number(match[1]);
  const m = Number(match[2]) - 1;
  const d = Number(match[3]);
  const dateObj = new Date(y, m, d);
  const [hh, mm] = (timePart ?? "00:00").split(":");
  return {
    dateStr: datePart,
    hours: pad2(Math.min(23, Math.max(0, Number(hh) || 0))),
    minutes: pad2(Math.min(59, Math.max(0, Number(mm) || 0))),
    dateObj,
  };
}

function formatDisplay(val?: string, showTime?: boolean): string {
  const { dateObj, hours, minutes } = parseValue(val);
  if (!dateObj) return "";
  const dmy = `${pad2(dateObj.getDate())}/${pad2(dateObj.getMonth() + 1)}/${dateObj.getFullYear()}`;
  return showTime ? `${dmy} ${hours}:${minutes}` : dmy;
}

export interface DatePickerProps {
  value?: string;
  onChange: (next: string) => void;
  placeholder?: string;
  min?: string;
  max?: string;
  showTime?: boolean;
  allowClear?: boolean;
  portaled?: boolean;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
}

export function DatePicker({
  value,
  onChange,
  placeholder,
  min,
  max,
  showTime = false,
  allowClear = true,
  portaled = true,
  disabled = false,
  className,
  "aria-label": ariaLabel,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false);
  const parsed = React.useMemo(() => parseValue(value), [value]);
  const [hourDraft, setHourDraft] = React.useState(parsed.hours);
  const [minuteDraft, setMinuteDraft] = React.useState(parsed.minutes);

  const [viewMonth, setViewMonth] = React.useState<Date>(() => {
    const base = parsed.dateObj ?? new Date();
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });

  React.useEffect(() => {
    if (open) {
      const base = parsed.dateObj ?? new Date();
      setViewMonth(new Date(base.getFullYear(), base.getMonth(), 1));
      setHourDraft(parsed.hours);
      setMinuteDraft(parsed.minutes);
    }
  }, [open, parsed.dateObj, parsed.hours, parsed.minutes]);

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const firstDayOfMonth = new Date(year, month, 1);
  // Monday = 0 ... Sunday = 6
  const startOffset = (firstDayOfMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayIso = toIsoDate(new Date());

  const minDate = min ? min.split("T")[0] : undefined;
  const maxDate = max ? max.split("T")[0] : undefined;

  const isDateDisabled = (iso: string) => {
    if (minDate && iso < minDate) return true;
    if (maxDate && iso > maxDate) return true;
    return false;
  };

  const commitDate = (isoDate: string, h = parsed.hours, m = parsed.minutes) => {
    if (showTime) {
      onChange(`${isoDate}T${h}:${m}`);
    } else {
      onChange(isoDate);
      setOpen(false);
    }
  };

  const cells: Array<{ iso: string; day: number; inMonth: boolean }> = [];
  const prevMonthDays = new Date(year, month, 0).getDate();
  for (let i = startOffset - 1; i >= 0; i--) {
    const d = new Date(year, month - 1, prevMonthDays - i);
    cells.push({ iso: toIsoDate(d), day: d.getDate(), inMonth: false });
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(year, month, day);
    cells.push({ iso: toIsoDate(d), day, inMonth: true });
  }
  const trailing = (7 - (cells.length % 7)) % 7;
  for (let day = 1; day <= trailing; day++) {
    const d = new Date(year, month + 1, day);
    cells.push({ iso: toIsoDate(d), day, inMonth: false });
  }

  const displayText = formatDisplay(value, showTime);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          aria-label={ariaLabel}
          className={cn(
            "flex h-9 sm:h-8 w-full items-center justify-between gap-2 rounded-sm border border-border-strong bg-surface px-2.5 text-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
            displayText ? "text-foreground" : "text-foreground-subtle",
            className,
          )}
        >
          <span className="flex min-w-0 items-center gap-1.5 truncate">
            <CalendarBlank
              className="h-3.5 w-3.5 shrink-0 text-foreground-muted"
              aria-hidden="true"
            />
            <span className="truncate font-mono">
              {displayText || placeholder || (showTime ? "dd/mm/yyyy hh:mm" : "dd/mm/yyyy")}
            </span>
          </span>
          {allowClear && displayText && !disabled && (
            <span
              role="button"
              tabIndex={-1}
              aria-label="Xóa ngày"
              onClick={(e) => {
                e.stopPropagation();
                onChange("");
              }}
              className="rounded p-0.5 text-foreground-subtle hover:bg-surface-hover hover:text-foreground"
            >
              <X className="h-3 w-3" aria-hidden="true" />
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        portaled={portaled}
        onClick={(e) => e.stopPropagation()}
        className="z-[70] w-64 rounded-lg p-3"
      >
        {/* Month navigation */}
        <div className="mb-2.5 flex items-center justify-between">
          <button
            type="button"
            aria-label="Tháng trước"
            onClick={() => setViewMonth(new Date(year, month - 1, 1))}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-surface text-foreground-muted hover:bg-surface-hover hover:text-foreground cursor-pointer"
          >
            <CaretLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <span className="text-xs font-semibold text-foreground">
            Tháng {month + 1}, {year}
          </span>
          <button
            type="button"
            aria-label="Tháng sau"
            onClick={() => setViewMonth(new Date(year, month + 1, 1))}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-surface text-foreground-muted hover:bg-surface-hover hover:text-foreground cursor-pointer"
          >
            <CaretRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Weekday headers */}
        <div className="mb-1 grid grid-cols-7 text-center text-[11px] font-medium text-foreground-subtle">
          {WEEKDAYS.map((w) => (
            <div key={w} className="py-1">
              {w}
            </div>
          ))}
        </div>

        {/* Days grid */}
        <div className="grid grid-cols-7 gap-0.5 text-center">
          {cells.map((cell) => {
            const isSelected = cell.iso === parsed.dateStr;
            const isToday = cell.iso === todayIso;
            const cellDisabled = isDateDisabled(cell.iso);

            return (
              <button
                key={cell.iso}
                type="button"
                disabled={cellDisabled}
                onClick={() => commitDate(cell.iso)}
                className={cn(
                  "flex h-8 w-full items-center justify-center rounded-md font-mono text-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-35",
                  !cell.inMonth && !isSelected && "text-foreground-subtle/60",
                  cell.inMonth &&
                    !isSelected &&
                    "text-foreground hover:bg-surface-hover",
                  isToday &&
                    !isSelected &&
                    "border border-primary/50 font-semibold text-primary",
                  isSelected &&
                    "bg-primary font-semibold text-primary-foreground",
                )}
              >
                {cell.day}
              </button>
            );
          })}
        </div>

        {/* Optional Time Picker */}
        {showTime && (
          <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-border-subtle pt-2.5 text-xs">
            <span className="inline-flex items-center gap-1 text-foreground-muted">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Giờ:
            </span>
            <div className="flex items-center gap-1">
              <input
                type="text"
                inputMode="numeric"
                maxLength={2}
                aria-label="Giờ"
                value={hourDraft}
                onChange={(e) => {
                  const raw = e.target.value.replace(/\D/g, "").slice(0, 2);
                  setHourDraft(raw);
                  if (raw !== "") {
                    const hh = pad2(Math.min(23, Math.max(0, Number(raw))));
                    const baseIso = parsed.dateStr || todayIso;
                    onChange(`${baseIso}T${hh}:${parsed.minutes}`);
                  }
                }}
                onBlur={() => {
                  const hh = pad2(
                    Math.min(23, Math.max(0, Number(hourDraft) || 0)),
                  );
                  setHourDraft(hh);
                  const baseIso = parsed.dateStr || todayIso;
                  onChange(`${baseIso}T${hh}:${parsed.minutes}`);
                }}
                className="h-7 w-11 rounded-sm border border-border-strong bg-surface px-1.5 text-center font-mono text-xs text-foreground focus:border-primary focus:outline-none"
              />
              <span className="font-mono text-foreground-subtle">:</span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={2}
                aria-label="Phút"
                value={minuteDraft}
                onChange={(e) => {
                  const raw = e.target.value.replace(/\D/g, "").slice(0, 2);
                  setMinuteDraft(raw);
                  if (raw !== "") {
                    const mm = pad2(Math.min(59, Math.max(0, Number(raw))));
                    const baseIso = parsed.dateStr || todayIso;
                    onChange(`${baseIso}T${parsed.hours}:${mm}`);
                  }
                }}
                onBlur={() => {
                  const mm = pad2(
                    Math.min(59, Math.max(0, Number(minuteDraft) || 0)),
                  );
                  setMinuteDraft(mm);
                  const baseIso = parsed.dateStr || todayIso;
                  onChange(`${baseIso}T${parsed.hours}:${mm}`);
                }}
                className="h-7 w-11 rounded-sm border border-border-strong bg-surface px-1.5 text-center font-mono text-xs text-foreground focus:border-primary focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Footer actions */}
        <div className="mt-2.5 flex items-center justify-between border-t border-border-subtle pt-2 text-[11px]">
          <button
            type="button"
            disabled={isDateDisabled(todayIso)}
            onClick={() => commitDate(todayIso)}
            className="font-medium text-primary hover:underline cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
          >
            Hôm nay
          </button>
          <div className="flex items-center gap-2">
            {allowClear && displayText && (
              <button
                type="button"
                onClick={() => {
                  onChange("");
                  setOpen(false);
                }}
                className="text-foreground-muted hover:text-foreground cursor-pointer"
              >
                Xóa
              </button>
            )}
            {showTime && (
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded bg-primary px-2 py-0.5 font-medium text-primary-foreground cursor-pointer"
              >
                Xong
              </button>
            )}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
