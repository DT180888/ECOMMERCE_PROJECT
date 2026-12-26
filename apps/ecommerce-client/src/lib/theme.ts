const THEME_STORAGE_KEY = "storefront_theme";

export function enforceLightTheme(): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.setAttribute("data-theme", "light");
  root.classList.remove("dark");
  try {
    window.localStorage.removeItem(THEME_STORAGE_KEY);
  } catch {
    // ignore storage access issues
  }
}

enforceLightTheme();
