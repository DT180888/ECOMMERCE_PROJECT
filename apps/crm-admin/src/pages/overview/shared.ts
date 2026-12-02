import * as React from "react";
import { useSearchParams } from "react-router-dom";
import {
  resolvePresetRange,
  type DatePresetKey,
  type DateRangeValue,
  type TimeInterval,
} from "@/lib/date-range";

export function growthBadge(pct: number): {
  label: string;
  tone: "positive" | "negative" | "neutral";
} {
  return {
    label: `${pct > 0 ? "+" : ""}${pct}% kỳ trước`,
    tone: pct > 0 ? "positive" : pct < 0 ? "negative" : "neutral",
  };
}

export function useUrlDateRange(
  defaultPreset: Exclude<DatePresetKey, "custom"> = "30d",
) {
  const [searchParams, setSearchParams] = useSearchParams();
  const fallback = React.useMemo(
    () => resolvePresetRange(defaultPreset),
    [defaultPreset],
  );

  const value: DateRangeValue = {
    preset:
      (searchParams.get("preset") as DatePresetKey | null) ?? defaultPreset,
    from: searchParams.get("from") ?? fallback.from,
    to: searchParams.get("to") ?? fallback.to,
    interval: (searchParams.get("interval") as TimeInterval | null) ?? "auto",
  };

  const setValue = (next: DateRangeValue) => {
    setSearchParams(
      (prev) => {
        const p = new URLSearchParams(prev);
        p.set("preset", next.preset);
        p.set("from", next.from);
        p.set("to", next.to);
        p.set("interval", next.interval);
        return p;
      },
      { replace: true },
    );
  };

  return [value, setValue] as const;
}
