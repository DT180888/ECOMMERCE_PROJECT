export type TimeInterval = "auto" | "day" | "week" | "month";

export type DatePresetKey =
  | "today"
  | "7d"
  | "30d"
  | "this_month"
  | "90d"
  | "custom";

export interface DateRangeValue {
  preset: DatePresetKey;
  from: string;
  to: string;
  interval: TimeInterval;
}

function toDateInput(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function resolvePresetRange(
  preset: Exclude<DatePresetKey, "custom">,
  now = new Date(),
): { from: string; to: string } {
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const start = new Date(end);

  if (preset === "7d") {
    start.setDate(end.getDate() - 6);
  } else if (preset === "30d") {
    start.setDate(end.getDate() - 29);
  } else if (preset === "90d") {
    start.setDate(end.getDate() - 89);
  } else if (preset === "this_month") {
    start.setDate(1);
  }

  return { from: toDateInput(start), to: toDateInput(end) };
}
