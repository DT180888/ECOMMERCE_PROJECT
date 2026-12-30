"use client";

import * as React from "react";
import { Clock } from "@phosphor-icons/react";

function computeRemainingSeconds(targetHHMM: string, now: Date): number {
  const [hStr, mStr] = targetHHMM.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;

  const target = new Date(now);
  target.setHours(h, m, 0, 0);
  if (target.getTime() <= now.getTime()) {
    target.setDate(target.getDate() + 1);
  }
  return Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
}

function splitHMS(totalSec: number): [string, string, string] {
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return [
    String(hrs).padStart(2, "0"),
    String(mins).padStart(2, "0"),
    String(secs).padStart(2, "0"),
  ];
}

export function HappyHourCountdown({
  dailyStartTime,
  dailyEndTime,
  windowState,
  variant = "pill",
}: {
  dailyStartTime: string;
  dailyEndTime: string;
  windowState: "always" | "active" | "upcoming" | "ended";
  variant?: "pill" | "scoreboard";
}) {
  const [mounted, setMounted] = React.useState(false);
  const [secondsLeft, setSecondsLeft] = React.useState<number>(0);

  React.useEffect(() => {
    setMounted(true);
    const targetTime =
      windowState === "upcoming" ? dailyStartTime : dailyEndTime;
    const tick = () => {
      setSecondsLeft(computeRemainingSeconds(targetTime, new Date()));
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [dailyStartTime, dailyEndTime, windowState]);

  if (windowState === "ended") return null;

  const [hh, mm, ss] = splitHMS(secondsLeft);

  if (variant === "scoreboard") {
    return (
      <div className="sapmoi-scoreboard">
        <span className="sapmoi-scoreboard-notch sapmoi-scoreboard-notch--left" />
        <span className="sapmoi-scoreboard-notch sapmoi-scoreboard-notch--right" />

        <div className="sapmoi-scoreboard-meta">
          <span className="sapmoi-scoreboard-status">
            <Clock size={13} weight="bold" />
            {windowState === "upcoming" ? "MỞ BÁN SAU" : "KẾT THÚC SAU"}
          </span>
          <span className="sapmoi-scoreboard-window sapmoi-tabular">
            {dailyStartTime} – {dailyEndTime}
          </span>
        </div>

        <div className="sapmoi-scoreboard-cells sapmoi-tabular">
          <span className="sapmoi-scoreboard-cell">{mounted ? hh : "--"}</span>
          <span className="sapmoi-scoreboard-sep">:</span>
          <span className="sapmoi-scoreboard-cell">{mounted ? mm : "--"}</span>
          <span className="sapmoi-scoreboard-sep">:</span>
          <span className="sapmoi-scoreboard-cell">{mounted ? ss : "--"}</span>
        </div>
      </div>
    );
  }

  return (
    <span className="sapmoi-countdown">
      <Clock size={14} weight="bold" />
      <span className="sapmoi-tabular">
        {windowState === "upcoming"
          ? mounted
            ? `Mở sau ${hh}:${mm}:${ss}`
            : `Sắp mở ${dailyStartTime}–${dailyEndTime}`
          : mounted
            ? `Còn ${hh}:${mm}:${ss}`
            : `${dailyStartTime}–${dailyEndTime}`}
      </span>
    </span>
  );
}
