import { Moon, Sun } from "@phosphor-icons/react";
import { useThemeStore } from "@/lib/theme";
import { Button } from "./button";

export function ThemeToggle() {
  const { resolved, toggleTheme } = useThemeStore();
  const isDark = resolved === "dark";

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      aria-label={isDark ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối"}
      title={isDark ? "Chế độ sáng" : "Chế độ tối"}
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-warning" weight="fill" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4" aria-hidden="true" />
      )}
    </Button>
  );
}
