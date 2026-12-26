import { create } from "zustand";

export type ThemePreference = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

const THEME_STORAGE_KEY = "crm_admin_theme";
const SIDEBAR_COLLAPSED_KEY = "crm_admin_sidebar_collapsed";
const PRIMARY_COLOR_STORAGE_KEY = "crm_admin_primary_color";

const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

export const BRAND_ACCENT_PRESETS = [
  { label: "Xanh Fluent (Mặc định)", hex: "#0067c0" },
  { label: "Xanh cổ vịt đậm", hex: "#0f766e" },
  { label: "Chàm đậm", hex: "#4f46e5" },
  { label: "Tím than", hex: "#6d28d9" },
  { label: "Than chì", hex: "#3a3a3a" },
] as const;

const ALLOWED_ACCENT_HEXES = new Set<string>(
  BRAND_ACCENT_PRESETS.map((p) => p.hex.toLowerCase()),
);

export function isAllowedBrandAccent(hex: string | null | undefined): hex is string {
  return Boolean(hex && ALLOWED_ACCENT_HEXES.has(hex.trim().toLowerCase()));
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace("#", "");
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function mixHex(hex1: string, hex2: string, weight2: number): string {
  const c1 = hexToRgb(hex1);
  const c2 = hexToRgb(hex2);
  const w1 = 1 - weight2;
  return rgbToHex(
    c1.r * w1 + c2.r * weight2,
    c1.g * w1 + c2.g * weight2,
    c1.b * w1 + c2.b * weight2,
  );
}

function getContrastOnPrimary(hex: string): string {
  const { r, g, b } = hexToRgb(hex);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? "#090b12" : "#ffffff";
}

function readStoredPrimaryColor(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PRIMARY_COLOR_STORAGE_KEY);
    if (isAllowedBrandAccent(raw)) return raw.trim().toLowerCase();
  } catch {
    // ignore
  }
  return null;
}

const PRIMARY_CSS_VARS = [
  "--color-primary",
  "--color-primary-hover",
  "--color-on-primary",
  "--color-primary-soft",
  "--color-primary-ink",
  "--color-ring",
] as const;

function applyPrimaryColorToDom(
  primaryColor: string | null,
  resolved: ResolvedTheme,
) {
  if (typeof document === "undefined") return;
  const style = document.documentElement.style;
  if (!primaryColor || !HEX_COLOR_REGEX.test(primaryColor)) {
    for (const prop of PRIMARY_CSS_VARS) {
      style.removeProperty(prop);
    }
    return;
  }

  style.setProperty("--color-primary", primaryColor);
  style.setProperty("--color-ring", primaryColor);
  style.setProperty("--color-on-primary", getContrastOnPrimary(primaryColor));

  if (resolved === "dark") {
    const darkAccent = mixHex(primaryColor, "#ffffff", 0.35);
    style.setProperty("--color-primary", darkAccent);
    style.setProperty("--color-ring", darkAccent);
    style.setProperty("--color-on-primary", "#0a1924");
    style.setProperty("--color-primary-hover", mixHex(darkAccent, "#ffffff", 0.14));
    style.setProperty("--color-primary-soft", mixHex(primaryColor, "#202020", 0.76));
    style.setProperty("--color-primary-ink", mixHex(primaryColor, "#ffffff", 0.72));
  } else {
    style.setProperty("--color-primary-hover", mixHex(primaryColor, "#000000", 0.14));
    style.setProperty("--color-primary-soft", mixHex(primaryColor, "#ffffff", 0.88));
    style.setProperty("--color-primary-ink", mixHex(primaryColor, "#000000", 0.25));
  }
}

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
    // ignore
  }
  return "light";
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
    // ignore
  }
}

function applyThemeToDom(resolved: ResolvedTheme) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.toggle("dark", resolved === "dark");
  root.setAttribute("data-theme", resolved);
}

interface ThemeState {
  preference: ThemePreference;
  resolved: ResolvedTheme;
  primaryColor: string | null;
  sidebarCollapsed: boolean;
  setTheme: (pref: ThemePreference) => void;
  toggleTheme: () => void;
  setPrimaryColor: (hex: string | null) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebarCollapsed: () => void;
}

const initialPreference = readStoredPreference();
const initialResolved: ResolvedTheme =
  initialPreference === "system" ? getSystemTheme() : initialPreference;
const initialPrimaryColor = readStoredPrimaryColor();
const initialCollapsed = readStoredCollapsed();

applyThemeToDom(initialResolved);
applyPrimaryColorToDom(initialPrimaryColor, initialResolved);

export const useThemeStore = create<ThemeState>((set, get) => ({
  preference: initialPreference,
  resolved: initialResolved,
  primaryColor: initialPrimaryColor,
  sidebarCollapsed: initialCollapsed,
  setTheme: (preference) => {
    const resolved =
      preference === "system" ? getSystemTheme() : preference;
    saveStorage(THEME_STORAGE_KEY, preference);
    applyThemeToDom(resolved);
    applyPrimaryColorToDom(get().primaryColor, resolved);
    set({ preference, resolved });
  },
  toggleTheme: () => {
    const next: ThemePreference =
      get().resolved === "dark" ? "light" : "dark";
    get().setTheme(next);
  },
  setPrimaryColor: (hex) => {
    const normalized = isAllowedBrandAccent(hex)
      ? hex.trim().toLowerCase()
      : null;
    try {
      if (normalized) {
        window.localStorage.setItem(PRIMARY_COLOR_STORAGE_KEY, normalized);
      } else {
        window.localStorage.removeItem(PRIMARY_COLOR_STORAGE_KEY);
      }
    } catch {
      // ignore
    }
    applyPrimaryColorToDom(normalized, get().resolved);
    set({ primaryColor: normalized });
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
      applyPrimaryColorToDom(state.primaryColor, resolved);
      useThemeStore.setState({ resolved });
    }
  });
}
