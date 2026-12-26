import * as React from "react";
import { Link } from "react-router-dom";
import {
  CaretDown,
  CaretRight,
  ClockCounterClockwise,
  ShoppingBag,
} from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateTime } from "@/lib/format";
import type { Customer360Response } from "../api";

type ActivityItem = Customer360Response["activities"][number];

interface OrderActivityGroup {
  key: string;
  orderId: number | null;
  orderNumber: string;
  latestAt: string;
  items: ActivityItem[];
}

function extractOrderMeta(act: ActivityItem): {
  orderId: number | null;
  orderNumber: string | null;
} {
  let orderId: number | null = null;
  let orderNumber: string | null = null;

  if (act.metadataJson) {
    try {
      const parsed = JSON.parse(act.metadataJson) as Record<string, unknown>;
      const rawId = parsed.OrderId ?? parsed.orderId;
      if (typeof rawId === "number" && Number.isFinite(rawId)) {
        orderId = rawId;
      }
      const rawNum = parsed.OrderNumber ?? parsed.orderNumber;
      if (typeof rawNum === "string" && rawNum.trim()) {
        orderNumber = rawNum.trim();
      }
    } catch {
      // ignore invalid JSON
    }
  }

  if (!orderNumber && act.eventType.toLowerCase().includes("order")) {
    const match = act.title.match(/#([A-Za-z0-9-]+)/);
    if (match?.[1]) {
      orderNumber = match[1];
    }
  }

  return { orderId, orderNumber };
}

export interface CustomerActivitiesTabProps {
  activities: ActivityItem[];
}

export function CustomerActivitiesTab({
  activities,
}: CustomerActivitiesTabProps) {
  const { orderGroups, otherActivities } = React.useMemo(() => {
    const groupMap = new Map<string, OrderActivityGroup>();
    const others: ActivityItem[] = [];

    for (const act of activities) {
      const { orderId, orderNumber } = extractOrderMeta(act);
      if (orderNumber || orderId) {
        const key = orderNumber ?? `id-${orderId}`;
        const existing = groupMap.get(key);
        if (existing) {
          existing.items.push(act);
          if (!existing.orderId && orderId) existing.orderId = orderId;
          if (act.createdAt > existing.latestAt) {
            existing.latestAt = act.createdAt;
          }
        } else {
          groupMap.set(key, {
            key,
            orderId,
            orderNumber: orderNumber ?? `#${orderId}`,
            latestAt: act.createdAt,
            items: [act],
          });
        }
      } else {
        others.push(act);
      }
    }

    const groups = Array.from(groupMap.values()).sort((a, b) =>
      b.latestAt.localeCompare(a.latestAt),
    );
    return { orderGroups: groups, otherActivities: others };
  }, [activities]);

  const [expandedKeys, setExpandedKeys] = React.useState<Set<string>>(
    () => new Set(orderGroups.slice(0, 2).map((g) => g.key)),
  );

  React.useEffect(() => {
    setExpandedKeys(new Set(orderGroups.slice(0, 2).map((g) => g.key)));
  }, [orderGroups]);

  const toggleGroup = (key: string) => {
    setExpandedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  if (activities.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Hoạt động gần đây</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl bg-surface-subtle/60 py-8 text-center text-xs text-foreground-subtle">
            Chưa ghi nhận hoạt động nào.
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {orderGroups.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingBag className="h-4 w-4 text-primary" aria-hidden="true" />
              Hành trình theo đơn hàng ({orderGroups.length} đơn)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {orderGroups.map((group) => {
              const isOpen = expandedKeys.has(group.key);
              return (
                <div
                  key={group.key}
                  className="overflow-hidden rounded-xl bg-surface-subtle"
                >
                  <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                    <button
                      type="button"
                      onClick={() => toggleGroup(group.key)}
                      className="flex min-w-0 flex-1 items-center gap-2 text-left text-xs cursor-pointer"
                    >
                      {isOpen ? (
                        <CaretDown className="h-3.5 w-3.5 shrink-0 text-foreground-muted" />
                      ) : (
                        <CaretRight className="h-3.5 w-3.5 shrink-0 text-foreground-muted" />
                      )}
                      <span className="truncate font-mono font-semibold text-foreground">
                        Đơn #{group.orderNumber}
                      </span>
                      <Badge variant="neutral" className="bg-surface">
                        {group.items.length} sự kiện
                      </Badge>
                    </button>

                    <div className="flex shrink-0 items-center gap-3">
                      <span className="hidden font-mono text-[11px] text-foreground-subtle sm:inline">
                        {formatDateTime(group.latestAt)}
                      </span>
                      {group.orderId && (
                        <Link
                          to={`/orders/list/${group.orderId}`}
                          className="text-xs font-medium text-primary hover:underline"
                        >
                          Xem đơn
                        </Link>
                      )}
                    </div>
                  </div>

                  {isOpen && (
                    <div className="space-y-1.5 px-3.5 pb-3 pt-1">
                      {group.items.map((act) => (
                        <div
                          key={act.id}
                          className="rounded-lg bg-surface px-3 py-2 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium text-foreground">
                              {act.title}
                            </span>
                            <span className="font-mono text-[11px] text-foreground-subtle">
                              {formatDateTime(act.createdAt)}
                            </span>
                          </div>
                          {act.description && (
                            <div className="mt-0.5 text-foreground-muted">
                              {act.description}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {otherActivities.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClockCounterClockwise
                className="h-4 w-4 text-primary"
                aria-hidden="true"
              />
              Hoạt động tài khoản & khác ({otherActivities.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {otherActivities.map((act) => (
              <div
                key={act.id}
                className="rounded-xl bg-surface-subtle px-3.5 py-2.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-foreground">
                    {act.title}
                  </span>
                  <span className="font-mono text-[11px] text-foreground-subtle">
                    {formatDateTime(act.createdAt)}
                  </span>
                </div>
                {act.description && (
                  <div className="mt-0.5 text-foreground-muted">
                    {act.description}
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
