import * as React from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  CaretRight,
  List,
  MagnifyingGlass,
  SidebarSimple,
  X,
} from "@phosphor-icons/react";
import { useShellNavigation, type NavModule } from "@/app/navigation";
import { cn } from "@/lib/cn";
import { useThemeStore } from "@/lib/theme";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent } from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { HelpShortcutsPopover } from "@/components/layout/HelpShortcutsPopover";
import {
  QuickCreateMenu,
  UserAccountMenu,
} from "@/components/layout/ShellShared";

function CollapsedModuleFlyout({
  mod,
  isActive,
  onNavigate,
}: {
  mod: NavModule;
  isActive: boolean;
  onNavigate?: () => void;
}) {
  const [open, setOpen] = React.useState(false);
  const Icon = mod.icon;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          title={mod.label}
          aria-label={mod.label}
          aria-expanded={open}
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
            isActive
              ? "bg-primary-soft text-primary-ink"
              : "text-foreground-muted hover:bg-surface-subtle hover:text-foreground",
          )}
        >
          <Icon
            className="h-5 w-5 shrink-0"
            weight={isActive ? "bold" : "regular"}
            aria-hidden="true"
          />
        </button>
      </PopoverTrigger>
      <PopoverContent side="right" align="start" sideOffset={10} className="w-52 p-2">
        <div className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-foreground-subtle">
          {mod.label}
        </div>
        <div className="mt-1 space-y-0.5">
          {mod.tabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              onClick={() => {
                setOpen(false);
                onNavigate?.();
              }}
              className={({ isActive: tabActive }) =>
                cn(
                  "flex items-center rounded-lg px-2.5 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                  tabActive
                    ? "bg-primary-soft font-semibold text-primary-ink"
                    : "text-foreground-muted hover:bg-surface-subtle hover:text-foreground",
                )
              }
            >
              <span className="truncate">{tab.label}</span>
            </NavLink>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function SidebarNavigation({
  collapsed = false,
  onNavigate,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const { activeModule, visibleModules } = useShellNavigation();

  if (collapsed) {
    return (
      <nav
        aria-label="Điều hướng thu gọn"
        className="flex flex-col items-center gap-1.5 px-2 py-3"
      >
        {visibleModules.map((mod) => (
          <CollapsedModuleFlyout
            key={mod.id}
            mod={mod}
            isActive={mod.id === activeModule.id}
            onNavigate={onNavigate}
          />
        ))}
      </nav>
    );
  }

  return (
    <nav aria-label="Điều hướng chính" className="space-y-5 px-3 py-3">
      {visibleModules.map((mod) => {
        const Icon = mod.icon;
        return (
          <div key={mod.id} className="space-y-1">
            <div className="flex items-center gap-2 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-foreground-subtle">
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{mod.label}</span>
            </div>
            <div className="space-y-0.5">
              {mod.tabs.map((tab) => (
                <NavLink
                  key={tab.to}
                  to={tab.to}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center rounded-lg px-2.5 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                      isActive
                        ? "bg-primary-soft font-semibold text-primary-ink"
                        : "text-foreground-muted hover:bg-surface-subtle hover:text-foreground",
                    )
                  }
                >
                  <span className="truncate">{tab.label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        );
      })}
    </nav>
  );
}

/**
 * Single Unified Collapsible Left Sidebar Shell (Apple HIG Borderless Tonal)
 * Relative h-screen overflow-hidden guarantees zero body/Radix double-scroll.
 */
export function AdminLayout() {
  const { pathname, activeModule, activeTab } = useShellNavigation();
  const { sidebarCollapsed, toggleSidebarCollapsed } = useThemeStore();

  const [commandOpen, setCommandOpen] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        toggleSidebarCollapsed();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggleSidebarCollapsed]);

  React.useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const ActiveModIcon = activeModule.icon;
  const isMac =
    typeof navigator !== "undefined" &&
    /Mac|iPhone|iPad/.test(navigator.platform);
  const shortcutLabel = isMac ? "⌘K" : "Ctrl K";

  return (
    <div className="relative flex h-screen w-full overflow-hidden bg-canvas text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-primary-foreground focus:shadow-popover"
      >
        Chuyển tới nội dung chính
      </a>
      {/* Desktop Collapsible Left Sidebar */}
      <aside
        aria-label="Thanh bên quản trị"
        className={cn(
          "hidden lg:flex h-full shrink-0 flex-col bg-surface transition-[width] duration-200",
          sidebarCollapsed ? "w-16" : "w-60",
        )}
      >
        <div
          className={cn(
            "flex h-14 shrink-0 items-center",
            sidebarCollapsed ? "justify-center px-2" : "justify-between px-4",
          )}
        >
          <NavLink
            to="/overview/dashboard"
            className="flex items-center gap-2.5 rounded-lg p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary font-mono text-xs font-bold text-primary-foreground">
              CC
            </span>
            {!sidebarCollapsed && (
              <span className="text-sm font-bold tracking-tight text-foreground">
                Commerce CRM
              </span>
            )}
          </NavLink>

          {!sidebarCollapsed && (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={toggleSidebarCollapsed}
              aria-label="Thu gọn thanh bên"
              title="Thu gọn thanh bên"
            >
              <SidebarSimple className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto">
          <SidebarNavigation collapsed={sidebarCollapsed} />
        </div>

        {sidebarCollapsed && (
          <div className="flex justify-center p-2">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={toggleSidebarCollapsed}
              aria-label="Mở rộng thanh bên"
              title="Mở rộng thanh bên"
            >
              <SidebarSimple className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        )}
      </aside>

      {/* Main Column: Slim Top Header + Single Scrollable <main> */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center justify-between gap-4 bg-surface px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <Button
              variant="ghost"
              size="icon-sm"
              className="lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Mở menu điều hướng"
            >
              <List className="h-5 w-5" aria-hidden="true" />
            </Button>

            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden items-center gap-1.5 text-foreground-muted sm:inline-flex">
                <ActiveModIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{activeModule.label}</span>
              </span>
              {activeTab && (
                <>
                  <CaretRight
                    className="hidden h-3.5 w-3.5 shrink-0 text-foreground-subtle sm:inline"
                    aria-hidden="true"
                  />
                  <span className="truncate font-semibold text-foreground">
                    {activeTab.label}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Button
              variant="ghost"
              size="icon-sm"
              className="sm:hidden"
              onClick={() => setCommandOpen(true)}
              aria-label="Tìm kiếm nhanh"
            >
              <MagnifyingGlass className="h-4 w-4" aria-hidden="true" />
            </Button>

            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label={`Tìm kiếm nhanh (${shortcutLabel})`}
              className="hidden h-9 w-56 items-center justify-between gap-2 rounded-lg bg-surface-subtle px-3 text-xs text-foreground-muted transition-colors hover:bg-surface-hover cursor-pointer sm:inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <span className="flex items-center gap-2 truncate">
                <MagnifyingGlass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">Tìm nhanh trang...</span>
              </span>
              <kbd className="rounded-md bg-surface px-1.5 py-0.5 font-mono text-[11px] text-foreground-subtle">
                {shortcutLabel}
              </kbd>
            </button>

            <ThemeToggle />
            <HelpShortcutsPopover />
            <QuickCreateMenu />
            <UserAccountMenu />
          </div>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="relative flex min-w-0 flex-1 flex-col overflow-y-auto focus:outline-none"
        >
          <div className="flex min-h-0 flex-1 flex-col px-4 py-5 sm:px-6">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Mobile Navigation Drawer */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="left"
          aria-label="Menu điều hướng di động"
          className="w-72 lg:hidden"
        >
          <div className="flex h-14 items-center justify-between px-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary font-mono text-xs font-bold text-primary-foreground">
                CC
              </span>
              <span className="text-sm font-bold text-foreground">Commerce CRM</span>
            </div>
            <SheetClose
              aria-label="Đóng menu"
              className="rounded-lg p-1.5 text-foreground-muted hover:bg-surface-subtle hover:text-foreground cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </SheetClose>
          </div>
          <div className="flex-1 overflow-y-auto">
            <SidebarNavigation onNavigate={() => setMobileOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>

      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
    </div>
  );
}
