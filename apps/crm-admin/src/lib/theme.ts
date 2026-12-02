import { create } from "zustand";

export type ThemePreference = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";
export type LayoutMode = "topnav" | "sidebar";
export type StylePreset = "micro-saas" | "linear";

const THEME_STORAGE_KEY = "crm_admin_theme";
const LAYOUT_STORAGE_KEY = "crm_admin_layout";
const STYLE_STORAGE_KEY = "crm_admin_style";
const SIDEBAR_COLLAPSED_KEY = "crm_admin_sidebar_collapsed";

function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function readStoredPreference(): ThemePreference {
  if (typeof window === "undefined") return "light";
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === "light" || raw === "dark" || raw === "system") return raw;
  } catch {
    // ignore storage errors
  }
  return "light";
}

function readStoredLayout(): LayoutMode {
  if (typeof window === "undefined") return "topnav";
  try {
    const raw = window.localStorage.getItem(LAYOUT_STORAGE_KEY);
    if (raw === "topnav" || raw === "sidebar") return raw;
  } catch {
    // ignore storage errors
  }
  return "topnav";
}

function readStoredStyle(): StylePreset {
  if (typeof window === "undefined") return "micro-saas";
  try {
    const raw = window.localStorage.getItem(STYLE_STORAGE_KEY);
    if (raw === "micro-saas" || raw === "linear") return raw;
  } catch {
    // ignore storage errors
  }
  return "micro-saas";
}

function readStoredCollapsed(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "true";
  } catch {
    return false;
  }
}

function saveStorage(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // ignore storage errors
  }
}

function applyThemeToDom(resolved: ResolvedTheme) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.toggle("dark", resolved === "dark");
  root.setAttribute("data-theme", resolved);
}

function applyStyleToDom(stylePreset: StylePreset) {
  if (typeof document === "undefined") return;
  document.documentElement.setAttribute("data-style", stylePreset);
}

interface ThemeState {
  preference: ThemePreference;
  resolved: ResolvedTheme;
  layoutMode: LayoutMode;
  stylePreset: StylePreset;
  sidebarCollapsed: boolean;
  setTheme: (pref: ThemePreference) => void;
  toggleTheme: () => void;
  setLayoutMode: (mode: LayoutMode) => void;
  setStylePreset: (preset: StylePreset) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebarCollapsed: () => void;
}

const initialPreference = readStoredPreference();
const initialResolved: ResolvedTheme =
  initialPreference === "system" ? getSystemTheme() : initialPreference;
const initialLayout = readStoredLayout();
const initialStyle = readStoredStyle();
const initialCollapsed = readStoredCollapsed();

applyThemeToDom(initialResolved);
applyStyleToDom(initialStyle);

export const useThemeStore = create<ThemeState>((set, get) => ({
  preference: initialPreference,
  resolved: initialResolved,
  layoutMode: initialLayout,
  stylePreset: initialStyle,
  sidebarCollapsed: initialCollapsed,
  setTheme: (preference) => {
    const resolved =
      preference === "system" ? getSystemTheme() : preference;
    saveStorage(THEME_STORAGE_KEY, preference);
    applyThemeToDom(resolved);
    set({ preference, resolved });
  },
  toggleTheme: () => {
    const next: ThemePreference =
      get().resolved === "dark" ? "light" : "dark";
    get().setTheme(next);
  },
  setLayoutMode: (layoutMode) => {
    saveStorage(LAYOUT_STORAGE_KEY, layoutMode);
    set({ layoutMode });
  },
  setStylePreset: (stylePreset) => {
    saveStorage(STYLE_STORAGE_KEY, stylePreset);
    applyStyleToDom(stylePreset);
    set({ stylePreset });
  },
  setSidebarCollapsed: (sidebarCollapsed) => {
    saveStorage(SIDEBAR_COLLAPSED_KEY, String(sidebarCollapsed));
    set({ sidebarCollapsed });
  },
  toggleSidebarCollapsed: () => {
    const next = !get().sidebarCollapsed;
    get().setSidebarCollapsed(next);
  },
}));

if (typeof window !== "undefined") {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", () => {
    const state = useThemeStore.getState();
    if (state.preference === "system") {
      const resolved = getSystemTheme();
      applyThemeToDom(resolved);
      useThemeStore.setState({ resolved });
    }
  });
}
