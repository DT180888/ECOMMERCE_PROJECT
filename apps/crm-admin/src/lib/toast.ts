import { create } from "zustand";

export type ToastTone = "success" | "error" | "warning" | "info";

export interface ToastItem {
  id: string;
  title: string;
  tone: ToastTone;
}

interface ToastState {
  items: ToastItem[];
  push: (title: string, tone?: ToastTone) => void;
  dismiss: (id: string) => void;
  pause: (id: string) => void;
  resume: (id: string) => void;
}

const timers = new Map<string, number>();

function getDuration(tone: ToastTone): number {
  if (tone === "error") return 8000;
  if (tone === "warning") return 5500;
  return 3400;
}

function scheduleDismiss(id: string, tone: ToastTone) {
  const existing = timers.get(id);
  if (existing !== undefined) window.clearTimeout(existing);
  const handle = window.setTimeout(() => {
    timers.delete(id);
    useToastStore.getState().dismiss(id);
  }, getDuration(tone));
  timers.set(id, handle);
}

export const useToastStore = create<ToastState>((set, get) => ({
  items: [],
  push: (title, tone = "info") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set((state) => ({ items: [...state.items, { id, title, tone }] }));
    scheduleDismiss(id, tone);
  },
  dismiss: (id) => {
    const existing = timers.get(id);
    if (existing !== undefined) {
      window.clearTimeout(existing);
      timers.delete(id);
    }
    set((state) => ({ items: state.items.filter((item) => item.id !== id) }));
  },
  pause: (id) => {
    const existing = timers.get(id);
    if (existing !== undefined) {
      window.clearTimeout(existing);
      timers.delete(id);
    }
  },
  resume: (id) => {
    const item = get().items.find((x) => x.id === id);
    if (item) scheduleDismiss(id, item.tone);
  },
}));

export function toast(title: string, tone: ToastTone = "success") {
  useToastStore.getState().push(title, tone);
}

toast.success = (title: string) => toast(title, "success");
toast.error = (title: string) => toast(title, "error");
toast.info = (title: string) => toast(title, "info");
toast.warning = (title: string) => toast(title, "warning");
