import { Moon, Sun } from "@phosphor-icons/react";
import { useThemeStore } from "@/lib/theme";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { resolved, toggleTheme } = useThemeStore();
  const isDark = resolved === "dark";

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={toggleTheme}
      aria-label={isDark ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối"}
      title={isDark ? "Chế độ sáng" : "Chế độ tối"}
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-warning" weight="bold" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4 text-primary" weight="bold" aria-hidden="true" />
      )}
    </Button>
  );
}
