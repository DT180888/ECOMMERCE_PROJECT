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
      className="fixed right-4 top-4 z-[100] flex w-full max-w-sm flex-col gap-2 pointer-events-none"
    >
      {items.map((item) => (
        <div
          key={item.id}
          className={cn(
            "pointer-events-auto flex items-center gap-2.5 rounded-md border bg-surface px-3.5 py-2.5 text-sm font-medium text-fg shadow-popover",
            item.tone === "success" && "border-fresh/40",
            item.tone === "error" && "border-danger/40",
            item.tone === "info" && "border-border",
          )}
        >
          {item.tone === "success" && (
            <CheckCircle size={18} weight="fill" className="shrink-0 text-fresh" />
          )}
          {item.tone === "error" && (
            <WarningCircle size={18} weight="fill" className="shrink-0 text-danger" />
          )}
          {item.tone === "info" && (
            <Info size={18} weight="fill" className="shrink-0 text-primary" />
          )}
          <span className="flex-1">{item.title}</span>
          <button
            type="button"
            onClick={() => dismiss(item.id)}
            aria-label="Đóng thông báo"
            className="rounded p-1 text-fg-subtle hover:bg-surface-subtle hover:text-fg"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
