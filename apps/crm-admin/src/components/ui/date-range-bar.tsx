import { CalendarBlank } from "@phosphor-icons/react";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/cn";
import {
  resolvePresetRange,
  type DatePresetKey,
  type DateRangeValue,
  type TimeInterval,
} from "@/lib/date-range";

const PRESETS: Array<{ key: Exclude<DatePresetKey, "custom">; label: string }> = [
  { key: "today", label: "Hôm nay" },
  { key: "7d", label: "7 ngày" },
  { key: "30d", label: "30 ngày" },
  { key: "this_month", label: "Tháng này" },
  { key: "90d", label: "90 ngày" },
];

export function DateRangeBar({
  value,
  onChange,
  showInterval = true,
}: {
  value: DateRangeValue;
  onChange: (next: DateRangeValue) => void;
  showInterval?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-surface p-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-medium text-foreground-muted">
          <CalendarBlank className="h-4 w-4 text-primary" aria-hidden="true" />
          Khoảng thời gian:
        </span>
        {PRESETS.map((item) => {
          const active = value.preset === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                const range = resolvePresetRange(item.key);
                onChange({
                  ...value,
                  preset: item.key,
                  from: range.from,
                  to: range.to,
                });
              }}
              className={cn(
                "rounded-pill border px-3 py-1 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
                active
                  ? "border-primary bg-primary-soft text-primary-ink"
                  : "border-border bg-surface text-foreground-muted hover:bg-surface-hover hover:text-foreground",
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5 text-xs text-foreground-muted">
          <span>Từ</span>
          <DatePicker
            aria-label="Từ ngày"
            value={value.from}
            max={value.to}
            allowClear={false}
            onChange={(next) => {
              if (!next) return;
              onChange({
                ...value,
                preset: "custom",
                from: next,
              });
            }}
            className="w-36"
          />
        </div>

        <div className="flex items-center gap-1.5 text-xs text-foreground-muted">
          <span>Đến</span>
          <DatePicker
            aria-label="Đến ngày"
            value={value.to}
            min={value.from}
            allowClear={false}
            onChange={(next) => {
              if (!next) return;
              onChange({
                ...value,
                preset: "custom",
                to: next,
              });
            }}
            className="w-36"
          />
        </div>

        {showInterval && (
          <Select
            value={value.interval}
            onValueChange={(val) =>
              onChange({
                ...value,
                interval: val as TimeInterval,
              })
            }
          >
            <SelectTrigger
              aria-label="Nhóm dữ liệu theo"
              className="h-8 w-[150px] text-xs"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="auto">Tự động (Auto)</SelectItem>
              <SelectItem value="day">Theo ngày</SelectItem>
              <SelectItem value="week">Theo tuần</SelectItem>
              <SelectItem value="month">Theo tháng</SelectItem>
            </SelectContent>
          </Select>
        )}
      </div>
    </div>
  );
}
