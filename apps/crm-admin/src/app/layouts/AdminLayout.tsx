import * as React from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  CaretLeft,
  CaretRight,
  List,
  MagnifyingGlass,
  X,
} from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { useThemeStore } from "@/lib/theme";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent } from "@/components/ui/dialog";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { useShellNavigation } from "@/app/navigation";
import {
  QuickCreateMenu,
  ShellModeSwitcher,
  UserAccountMenu,
} from "@/components/layout/ShellShared";

function SidebarNavGroups({
  collapsed = false,
  onNavigate,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const { activeModule, visibleModules } = useShellNavigation();

  if (collapsed) {
    return (
      <nav aria-label="Điều hướng Sidebar thu gọn" className="space-y-1.5 px-2 py-3">
        {visibleModules.map((mod) => {
          const Icon = mod.icon;
          const isActive = mod.id === activeModule.id;
          return (
            <NavLink
              key={mod.id}
              to={mod.tabs[0].to}
              title={mod.label}
              aria-label={mod.label}
              onClick={onNavigate}
              className={cn(
                "flex h-9 w-full items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
                isActive
                  ? "bg-primary-soft text-primary-ink"
                  : "text-foreground-muted hover:bg-surface-hover hover:text-foreground",
              )}
            >
              <Icon
                className="h-4 w-4 shrink-0"
                weight={isActive ? "bold" : "regular"}
                aria-hidden="true"
              />
            </NavLink>
          );
        })}
      </nav>
    );
  }

  return (
    <nav aria-label="Điều hướng Sidebar" className="space-y-5 px-3 py-4">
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
                      "flex items-center rounded-md px-2.5 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
                      isActive
                        ? "bg-primary-soft font-medium text-primary-ink"
                        : "text-foreground-muted hover:bg-surface-hover hover:text-foreground",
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
 * Unified AppShell supporting both Top-Nav (2-tier) and Linear Sidebar modes
 * while anchoring the h-14 Header and keeping a single stable <Outlet />.
 */
export function AdminLayout() {
  const { pathname, activeModule, activeTab, visibleModules, activeVisibleTabs } =
    useShellNavigation();
  const { layoutMode, sidebarCollapsed, toggleSidebarCollapsed } =
    useThemeStore();

  const [commandOpen, setCommandOpen] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  React.useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const isSidebar = layoutMode === "sidebar";
  const ActiveModIcon = activeModule.icon;

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-canvas text-foreground">
      {/* Universal h-14 Header (Zero layout shift between Top-Nav & Sidebar) */}
      <header className="shrink-0 z-40 bg-surface">
        <div
          className={cn(
            "flex h-14 items-center justify-between gap-4 px-4 sm:px-6",
            !isSidebar && "mx-auto max-w-[1600px]",
          )}
        >
          {/* Left: Mobile Trigger + Brand */}
          <div className="flex items-center gap-3 shrink-0">
            <Button
              variant="ghost"
              size="icon-sm"
              className="lg:hidden"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Đóng menu" : "Mở menu"}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <List className="h-5 w-5" aria-hidden="true" />
              )}
            </Button>

            <NavLink
              to="/overview/dashboard"
              className="flex items-center gap-2.5 rounded-md px-1 py-1 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground font-mono text-xs font-bold">
                CA
              </span>
              <span className="text-sm font-bold tracking-tight text-foreground">
                crm-admin
              </span>
            </NavLink>
          </div>

          {/* Center: Top-Nav primary modules OR Sidebar dynamic breadcrumb */}
          {isSidebar ? (
            <div className="hidden lg:flex flex-1 items-center gap-2 min-w-0 text-sm">
              <span className="inline-flex items-center gap-1.5 text-foreground-muted">
                <ActiveModIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{activeModule.label}</span>
              </span>
              {activeTab && (
                <>
                  <CaretRight
                    className="h-3.5 w-3.5 text-foreground-subtle shrink-0"
                    aria-hidden="true"
                  />
                  <span className="truncate font-semibold text-foreground">
                    {activeTab.label}
                  </span>
                </>
              )}
            </div>
          ) : (
            <nav
              aria-label="Điều hướng phân hệ chính"
              className="hidden lg:flex items-center gap-1 overflow-x-auto"
            >
              {visibleModules.map((mod) => {
                const Icon = mod.icon;
                const isActive = mod.id === activeModule.id;
                return (
                  <NavLink
                    key={mod.id}
                    to={mod.tabs[0].to}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
                      isActive
                        ? "bg-primary-soft text-primary-ink"
                        : "text-foreground-muted hover:bg-surface-hover hover:text-foreground",
                    )}
                  >
                    <Icon
                      className="h-4 w-4 shrink-0"
                      weight={isActive ? "bold" : "regular"}
                      aria-hidden="true"
                    />
                    <span>{mod.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          )}

          {/* Right: Command Search + Switcher + Theme + Quick Create + Account */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label="Mở tìm kiếm nhanh Ctrl+K"
              className="hidden sm:inline-flex h-9 w-56 items-center justify-between gap-2 rounded-md border border-border-strong bg-surface px-3 text-xs text-foreground-muted hover:bg-surface-hover cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <span className="flex items-center gap-2 truncate">
                <MagnifyingGlass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">Tìm đơn, SKU, khách...</span>
              </span>
              <kbd className="rounded border border-border bg-surface-subtle px-1.5 py-0.5 font-mono text-[11px] text-foreground-subtle">
                ⌘K
              </kbd>
            </button>

            <ShellModeSwitcher />
            <ThemeToggle />
            <QuickCreateMenu />
            <UserAccountMenu />
          </div>
        </div>

        {/* Mobile Nav Collapse (Top-Nav mode) */}
        {!isSidebar && mobileOpen && (
          <nav
            aria-label="Điều hướng di động"
            className="lg:hidden border-t border-border-subtle bg-surface px-4 py-2.5 space-y-1"
          >
            {visibleModules.map((mod) => {
              const Icon = mod.icon;
              const isActive = mod.id === activeModule.id;
              return (
                <NavLink
                  key={mod.id}
                  to={mod.tabs[0].to}
                  className={cn(
                    "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium",
                    isActive
                      ? "bg-primary-soft text-primary-ink"
                      : "text-foreground-muted hover:bg-surface-hover",
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{mod.label}</span>
                </NavLink>
              );
            })}
          </nav>
        )}

        {/* Row 2: Contextual Sub-Tabs Bar (Top-Nav mode only) */}
        {!isSidebar && (
          <div className="border-t border-border-subtle bg-surface">
            <div className="mx-auto flex h-11 max-w-[1600px] items-center gap-1 overflow-x-auto px-4 sm:px-6">
              {activeVisibleTabs.map((tab) => (
                <NavLink
                  key={tab.to}
                  to={tab.to}
                  className={({ isActive }) =>
                    cn(
                      "relative inline-flex h-11 items-center px-3 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
                      isActive
                        ? "text-primary-ink after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:bg-primary after:rounded-pill"
                        : "text-foreground-muted hover:text-foreground",
                    )
                  }
                >
                  {tab.label}
                </NavLink>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Workspace Body: Optional Left Sidebar + Stable <Outlet /> */}
      <div className="flex flex-1 min-h-0 w-full">
        {isSidebar && (
          <aside
            aria-label="Thanh điều hướng bên trái"
            className={cn(
              "hidden lg:flex h-full flex-col shrink-0 bg-surface transition-[width] duration-150",
              sidebarCollapsed ? "w-16" : "w-60",
            )}
          >
            <div className="flex-1 overflow-y-auto">
              <SidebarNavGroups collapsed={sidebarCollapsed} />
            </div>
            <div className="border-t border-border-subtle p-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleSidebarCollapsed}
                aria-label={sidebarCollapsed ? "Mở rộng thanh bên" : "Thu gọn thanh bên"}
                className="w-full justify-center text-xs text-foreground-muted"
              >
                {sidebarCollapsed ? (
                  <CaretRight className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <>
                    <CaretLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Thu gọn menu</span>
                  </>
                )}
              </Button>
            </div>
          </aside>
        )}

        <main className="flex-1 min-w-0 overflow-y-auto rounded-md">
          <div
            className={cn(
              "px-4 sm:px-6 py-5",
              !isSidebar && "mx-auto max-w-[1600px]",
            )}
          >
            <Outlet />
          </div>
        </main>
      </div>

      {/* Mobile Left Slide-Over Drawer (Sidebar mode) */}
      {isSidebar && (
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetContent
            side="left"
            aria-label="Menu điều hướng"
            className="w-72 lg:hidden"
          >
            <div className="flex h-14 items-center justify-between border-b border-border px-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground font-mono text-xs font-bold">
                  CA
                </span>
                <span className="text-sm font-bold text-foreground">crm-admin</span>
              </div>
              <SheetClose
                aria-label="Đóng menu"
                className="rounded-md p-1.5 text-foreground-muted hover:bg-surface-subtle hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </SheetClose>
            </div>
            <div className="flex-1 overflow-y-auto">
              <SidebarNavGroups onNavigate={() => setMobileOpen(false)} />
            </div>
          </SheetContent>
        </Sheet>
      )}

      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
    </div>
  );
}
