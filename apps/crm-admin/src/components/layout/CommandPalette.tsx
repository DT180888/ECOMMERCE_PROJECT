import * as React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, MagnifyingGlass } from "@phosphor-icons/react";
import { PERMISSIONS, useShellNavigation } from "@/app/navigation";
import { useAuthStore } from "@/features/auth";
import { cn } from "@/lib/cn";
import { normalizeVi } from "@/lib/text";
import { useThemeStore } from "@/lib/theme";
import { Dialog, DialogRawContent } from "@/components/ui/dialog";

export interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface CommandItem {
  id: string;
  group: string;
  label: string;
  onSelect: () => void;
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const navigate = useNavigate();
  const { visibleModules } = useShellNavigation();
  const hasPermission = useAuthStore((s) => s.hasPermission);
  const { toggleTheme, toggleSidebarCollapsed, resolved } = useThemeStore();
  const [query, setQuery] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState(0);

  React.useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
    }
  }, [open]);

  React.useEffect(() => {
    if (!open) return;
    document
      .getElementById(`cmd-opt-${activeIndex}`)
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  const items = React.useMemo<CommandItem[]>(() => {
    const raw = query.trim();
    const kw = normalizeVi(raw);

    const quickActions: CommandItem[] = [];
    if (hasPermission(PERMISSIONS.Products.Create)) {
      quickActions.push({
        id: "act:new-product",
        group: "Thao tác nhanh",
        label: "Thêm sản phẩm mới",
        onSelect: () => navigate("/catalog/products/new"),
      });
    }
    if (
      hasPermission(PERMISSIONS.Crm.ManageTickets) ||
      hasPermission(PERMISSIONS.Crm.ViewTickets)
    ) {
      quickActions.push({
        id: "act:new-ticket",
        group: "Thao tác nhanh",
        label: "Tạo Ticket hỗ trợ mới",
        onSelect: () => navigate("/orders/tickets?create=1"),
      });
    }
    if (hasPermission(PERMISSIONS.Promotions.Create)) {
      quickActions.push({
        id: "act:new-promo",
        group: "Thao tác nhanh",
        label: "Tạo chương trình khuyến mãi",
        onSelect: () => navigate("/marketing/promotions?create=1"),
      });
    }
    quickActions.push(
      {
        id: "act:toggle-theme",
        group: "Thao tác nhanh",
        label:
          resolved === "dark"
            ? "Chuyển giao diện Sáng"
            : "Chuyển giao diện Tối",
        onSelect: () => toggleTheme(),
      },
      {
        id: "act:toggle-sidebar",
        group: "Thao tác nhanh",
        label: "Thu gọn / Mở rộng thanh điều hướng",
        onSelect: () => toggleSidebarCollapsed(),
      },
    );

    const routeItems: CommandItem[] = [];
    for (const mod of visibleModules) {
      for (const tab of mod.tabs) {
        routeItems.push({
          id: `nav:${mod.id}:${tab.to}`,
          group: mod.label,
          label: tab.label,
          onSelect: () => navigate(tab.to),
        });
      }
    }

    if (!kw) {
      return [...quickActions, ...routeItems];
    }

    const matched = [...quickActions, ...routeItems].filter(
      (item) =>
        normalizeVi(item.label).includes(kw) ||
        normalizeVi(item.group).includes(kw) ||
        item.id.toLowerCase().includes(kw),
    );

    if (raw.length >= 2) {
      const encoded = encodeURIComponent(raw);
      const deepSearch: CommandItem[] = [];
      if (hasPermission(PERMISSIONS.Orders.View)) {
        deepSearch.push({
          id: `search:orders:${raw}`,
          group: "Tra cứu trực tiếp",
          label: `Tìm đơn hàng "${raw}"`,
          onSelect: () => navigate(`/orders/list?keyword=${encoded}`),
        });
      }
      if (hasPermission(PERMISSIONS.Crm.ViewTickets)) {
        deepSearch.push({
          id: `search:tickets:${raw}`,
          group: "Tra cứu trực tiếp",
          label: `Tìm ticket hỗ trợ "${raw}"`,
          onSelect: () => navigate(`/orders/tickets?keyword=${encoded}`),
        });
      }
      if (hasPermission(PERMISSIONS.Users.View)) {
        deepSearch.push({
          id: `search:customers:${raw}`,
          group: "Tra cứu trực tiếp",
          label: `Tìm khách hàng "${raw}"`,
          onSelect: () => navigate(`/customers/list?search=${encoded}`),
        });
      }
      if (hasPermission(PERMISSIONS.Products.View)) {
        deepSearch.push({
          id: `search:skus:${raw}`,
          group: "Tra cứu trực tiếp",
          label: `Tìm tồn kho SKU "${raw}"`,
          onSelect: () => navigate(`/catalog/skus?search=${encoded}`),
        });
      }
      return [...matched, ...deepSearch];
    }

    return matched;
  }, [
    query,
    visibleModules,
    hasPermission,
    navigate,
    resolved,
    toggleTheme,
    toggleSidebarCollapsed,
  ]);

  const executeItem = (item: CommandItem) => {
    onOpenChange(false);
    item.onSelect();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogRawContent
        aria-label="Tìm kiếm và thao tác nhanh"
        className="left-1/2 top-[16%] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 overflow-hidden p-0"
      >
        <div className="flex items-center gap-2.5 bg-surface-subtle/70 px-4 py-3">
          <MagnifyingGlass
            className="h-4 w-4 shrink-0 text-foreground-muted"
            aria-hidden="true"
          />
          <input
            autoFocus
            role="combobox"
            aria-expanded={open}
            aria-controls="crm-command-listbox"
            aria-autocomplete="list"
            aria-activedescendant={
              items[activeIndex] ? `cmd-opt-${activeIndex}` : undefined
            }
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActiveIndex((prev) =>
                  items.length === 0 ? 0 : (prev + 1) % items.length,
                );
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActiveIndex((prev) =>
                  items.length === 0
                    ? 0
                    : (prev - 1 + items.length) % items.length,
                );
              } else if (e.key === "Enter" && items[activeIndex]) {
                e.preventDefault();
                executeItem(items[activeIndex]);
              }
            }}
            placeholder="Tìm trang, thao tác nhanh hoặc mã đơn / ticket / email..."
            className="w-full bg-transparent text-sm text-foreground placeholder:text-foreground-subtle focus:outline-none"
          />
          <span className="sr-only" aria-live="polite">
            {items.length} kết quả
          </span>
          <kbd className="rounded-md bg-surface px-1.5 py-0.5 font-mono text-[11px] text-foreground-subtle">
            ESC
          </kbd>
        </div>

        <div
          id="crm-command-listbox"
          role="listbox"
          aria-label="Kết quả tìm kiếm nhanh"
          className="max-h-80 overflow-y-auto p-2"
        >
          {items.length === 0 ? (
            <div className="py-8 text-center text-xs text-foreground-subtle">
              Không tìm thấy mục phù hợp.
            </div>
          ) : (
            items.map((item, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  id={`cmd-opt-${idx}`}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => executeItem(item)}
                  className={cn(
                    "flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors cursor-pointer",
                    active
                      ? "bg-primary-soft text-primary-ink"
                      : "text-foreground hover:bg-surface-subtle",
                  )}
                >
                  <div className="min-w-0">
                    <span className="text-xs text-foreground-muted">
                      {item.group} /{" "}
                    </span>
                    <span className="font-medium">{item.label}</span>
                  </div>
                  <ArrowRight
                    className="h-3.5 w-3.5 shrink-0 text-foreground-subtle"
                    aria-hidden="true"
                  />
                </button>
              );
            })
          )}
        </div>
      </DialogRawContent>
    </Dialog>
  );
}
