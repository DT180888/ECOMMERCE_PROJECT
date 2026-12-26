import {
  resolvePresetRange,
  type DatePresetKey,
  type DateRangeValue,
  type TimeInterval,
} from "@/lib/date-range";
import { cn } from "@/lib/cn";
import { DatePicker } from "./date-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";

const PRESETS: Array<{ key: Exclude<DatePresetKey, "custom">; label: string }> = [
  { key: "today", label: "Hôm nay" },
  { key: "7d", label: "7 ngày" },
  { key: "30d", label: "30 ngày" },
  { key: "this_month", label: "Tháng này" },
  { key: "90d", label: "90 ngày" },
];

export interface DateRangeBarProps {
  value: DateRangeValue;
  onChange: (next: DateRangeValue) => void;
  showInterval?: boolean;
  actions?: React.ReactNode;
  className?: string;
}

export function DateRangeBar({
  value,
  onChange,
  showInterval = false,
  actions,
  className,
}: DateRangeBarProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 ",
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        <div
          role="group"
          aria-label="Khoảng thời gian"
          className="inline-flex h-9 flex-wrap items-center gap-1 rounded-lg bg-surface-subtle p-1"
        >
          {PRESETS.map((p) => {
            const active = value.preset === p.key;
            return (
              <button
                key={p.key}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  const range = resolvePresetRange(p.key);
                  onChange({ ...value, preset: p.key, ...range });
                }}
                className={cn(
                  "inline-flex h-full items-center rounded-md px-2.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                  active
                    ? "bg-primary-soft font-semibold text-primary-ink"
                    : "text-foreground-muted hover:text-foreground",
                )}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <DatePicker
            value={value.from}
            max={value.to || undefined}
            allowClear={false}
            aria-label="Từ ngày"
            className="w-36"
            onChange={(from) =>
              onChange({ ...value, preset: "custom", from })
            }
          />
          <span className="text-xs text-foreground-subtle">→</span>
          <DatePicker
            value={value.to}
            min={value.from || undefined}
            allowClear={false}
            aria-label="Đến ngày"
            className="w-36"
            onChange={(to) =>
              onChange({ ...value, preset: "custom", to })
            }
          />
        </div>

        {showInterval && (
          <Select
            value={value.interval}
            onValueChange={(interval) =>
              onChange({ ...value, interval: interval as TimeInterval })
            }
          >
            <SelectTrigger aria-label="Chu kỳ nhóm" className="w-36 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="auto">Tự động</SelectItem>
              <SelectItem value="day">Theo ngày</SelectItem>
              <SelectItem value="week">Theo tuần</SelectItem>
              <SelectItem value="month">Theo tháng</SelectItem>
            </SelectContent>
          </Select>
        )}
      </div>

      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
