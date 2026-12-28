"use client";

import { create } from "zustand";
import { CheckCircle, Info, WarningCircle, X } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";

export type ToastTone = "info" | "success" | "error";

interface ToastItem {
  id: string;
  title: string;
  tone: ToastTone;
}

interface ToastState {
  items: ToastItem[];
  push: (title: string, tone?: ToastTone) => void;
  dismiss: (id: string) => void;
}

export const useToastStore = create<ToastState>((set) => ({
  items: [],
  push: (title, tone = "info") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set((state) => ({ items: [...state.items.slice(-3), { id, title, tone }] }));
    setTimeout(() => {
      set((state) => ({ items: state.items.filter((x) => x.id !== id) }));
    }, 3600);
  },
  dismiss: (id) =>
    set((state) => ({ items: state.items.filter((x) => x.id !== id) })),
}));

export const toast = {
  info: (msg: string) => useToastStore.getState().push(msg, "info"),
  success: (msg: string) => useToastStore.getState().push(msg, "success"),
  error: (msg: string) => useToastStore.getState().push(msg, "error"),
};

export function ToastHost() {
  const { items, dismiss } = useToastStore();
  if (items.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 top-4 z-[100] flex w-full max-w-sm flex-col gap-2"
    >
      {items.map((item) => (
        <div
          key={item.id}
          className={cn(
            "pointer-events-auto flex items-center gap-2.5 rounded-xl bg-shell px-4 py-3 text-sm font-medium text-shell-fg shadow-float",
          )}
        >
          {item.tone === "success" && (
            <CheckCircle
              size={18}
              weight="fill"
              className="shrink-0 text-accent"
            />
          )}
          {item.tone === "error" && (
            <WarningCircle
              size={18}
              weight="fill"
              className="shrink-0 text-[#fda4af]"
            />
          )}
          {item.tone === "info" && (
            <Info size={18} weight="fill" className="shrink-0 text-shell-muted" />
          )}
          <span className="flex-1 leading-snug">{item.title}</span>
          <button
            type="button"
            onClick={() => dismiss(item.id)}
            aria-label="Đóng thông báo"
            className="rounded-full p-1 text-shell-muted hover:bg-white/10 hover:text-white"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
