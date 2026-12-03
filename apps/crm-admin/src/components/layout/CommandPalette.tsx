import * as React from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, MagnifyingGlass } from "@phosphor-icons/react";
import { NAV_MODULES } from "@/app/navigation";
import { useAuthStore } from "@/features/auth";
import { Dialog, DialogRawContent } from "@/components/ui/dialog";
import { catalogApi } from "@/features/catalog";
import { usersApi } from "@/features/customers";
import { ordersApi } from "@/features/orders";

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const navigate = useNavigate();
  const hasPermission = useAuthStore((s) => s.hasPermission);
  const [query, setQuery] = React.useState("");
  const [debounced, setDebounced] = React.useState("");

  React.useEffect(() => {
    if (!open) {
      setQuery("");
      setDebounced("");
      return;
    }
    const timer = window.setTimeout(() => setDebounced(query.trim()), 250);
    return () => window.clearTimeout(timer);
  }, [open, query]);

  const normalized = debounced.toLowerCase();
  const searchEnabled = open && normalized.length >= 2;

  const ordersQuery = useQuery({
    queryKey: ["cmd-search", "orders", normalized],
    queryFn: () => ordersApi.list({ keyword: debounced, page: 1, size: 4 }),
    enabled: searchEnabled,
  });

  const productsQuery = useQuery({
    queryKey: ["cmd-search", "products", normalized],
    queryFn: () => catalogApi.listProducts({ keyword: debounced, page: 1, size: 4 }),
    enabled: searchEnabled,
  });

  const usersQuery = useQuery({
    queryKey: ["cmd-search", "users", normalized],
    queryFn: () => usersApi.list({ search: debounced, page: 1, size: 4 }),
    enabled: searchEnabled,
  });

  const routes = React.useMemo(() => {
    const all = NAV_MODULES.flatMap((mod) =>
      mod.tabs
        .filter((tab) => !tab.permission || hasPermission(tab.permission))
        .map((tab) => ({
          title: `${mod.label} — ${tab.label}`,
          to: tab.to,
        })),
    );
    const localQ = query.trim().toLowerCase();
    if (!localQ) return all.slice(0, 6);
    return all.filter((item) => item.title.toLowerCase().includes(localQ));
  }, [query, hasPermission]);

  const matchedOrders = ordersQuery.data?.items ?? [];
  const matchedProducts = productsQuery.data?.items ?? [];
  const matchedCustomers = usersQuery.data?.items ?? [];

  const go = (to: string) => {
    onOpenChange(false);
    navigate(to);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogRawContent
        aria-label="Tìm kiếm nhanh"
        className="left-1/2 top-[15%] w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-lg border border-border"
      >
          <div className="flex items-center gap-2.5 border-b border-border px-3.5 py-2.5">
            <MagnifyingGlass className="h-4 w-4 text-foreground-subtle" aria-hidden="true" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Gõ tên trang, mã đơn, sản phẩm hoặc email khách (tối thiểu 2 ký tự)..."
              className="w-full bg-transparent text-sm text-foreground placeholder:text-foreground-subtle focus:outline-none"
            />
            <kbd className="rounded border border-border bg-surface-subtle px-1.5 py-0.5 font-mono text-[11px] text-foreground-subtle">
              ESC
            </kbd>
          </div>

          <div className="max-h-80 overflow-y-auto p-2 space-y-3">
            {routes.length > 0 && (
              <div>
                <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-foreground-subtle">
                  Điều hướng
                </div>
                {routes.map((r) => (
                  <button
                    key={r.to}
                    type="button"
                    onClick={() => go(r.to)}
                    className="flex w-full items-center justify-between rounded-sm px-2.5 py-2 text-left text-sm text-foreground hover:bg-primary-soft hover:text-primary-ink cursor-pointer"
                  >
                    <span>{r.title}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ))}
              </div>
            )}

            {matchedOrders.length > 0 && (
              <div>
                <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-foreground-subtle">
                  Đơn hàng
                </div>
                {matchedOrders.map((o) => (
                  <button
                    key={o.orderId}
                    type="button"
                    onClick={() => go(`/orders/list/${o.orderId}`)}
                    className="flex w-full items-center justify-between rounded-sm px-2.5 py-2 text-left text-sm hover:bg-primary-soft cursor-pointer"
                  >
                    <span className="font-mono text-xs font-medium text-primary-ink">
                      {o.orderNumber}
                    </span>
                    <span className="text-foreground-muted">
                      {o.customerName || o.email || "Khách lẻ"}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {matchedProducts.length > 0 && (
              <div>
                <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-foreground-subtle">
                  Sản phẩm
                </div>
                {matchedProducts.map((p) => (
                  <button
                    key={p.productId}
                    type="button"
                    onClick={() => go(`/catalog/products/${p.productId}`)}
                    className="flex w-full items-center justify-between rounded-sm px-2.5 py-2 text-left text-sm hover:bg-primary-soft cursor-pointer"
                  >
                    <span className="truncate">{p.name}</span>
                    <span className="font-mono text-xs text-foreground-subtle">
                      #{p.productId}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {matchedCustomers.length > 0 && (
              <div>
                <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-foreground-subtle">
                  Khách hàng
                </div>
                {matchedCustomers.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => go(`/customers/list/${encodeURIComponent(c.id)}`)}
                    className="flex w-full items-center justify-between rounded-sm px-2.5 py-2 text-left text-sm hover:bg-primary-soft cursor-pointer"
                  >
                    <span>{c.fullName || c.email}</span>
                    <span className="text-xs text-foreground-subtle">{c.email}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
      </DialogRawContent>
    </Dialog>
  );
}
