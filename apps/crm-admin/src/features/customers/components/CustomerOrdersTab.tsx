import * as React from "react";
import { Link, useNavigate } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import { DataView } from "@/components/ui/data-view";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDateTime } from "@/lib/format";
import type { Customer360Response } from "../api";

type RecentOrder = Customer360Response["recentOrders"][number];

export interface CustomerOrdersTabProps {
  orders: RecentOrder[];
}

export function CustomerOrdersTab({ orders }: CustomerOrdersTabProps) {
  const navigate = useNavigate();

  const columns = React.useMemo<ColumnDef<RecentOrder, unknown>[]>(
    () => [
      {
        accessorKey: "orderNumber",
        header: "Mã đơn",
        cell: ({ row }) => (
          <Link
            to={`/orders/list/${row.original.orderId}`}
            onClick={(e) => e.stopPropagation()}
            className="font-mono text-xs font-semibold text-primary-ink hover:underline"
          >
            {row.original.orderNumber}
          </Link>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Ngày đặt",
        cell: ({ row }) => (
          <span className="font-mono text-xs text-foreground-muted tabular-nums">
            {formatDateTime(row.original.createdAt)}
          </span>
        ),
      },
      {
        accessorKey: "itemCount",
        header: "Số SP",
        cell: ({ row }) => (
          <span className="text-xs text-foreground-muted tabular-nums">
            {row.original.itemCount} SP
          </span>
        ),
      },
      {
        accessorKey: "totalMinor",
        header: "Tổng tiền",
        cell: ({ row }) => (
          <span className="font-mono text-xs font-semibold text-foreground tabular-nums">
            {formatCurrency(row.original.totalMinor)}
          </span>
        ),
      },
      {
        accessorKey: "statusText",
        header: "Trạng thái",
        cell: ({ row }) => (
          <Badge variant="neutral">{row.original.statusText}</Badge>
        ),
      },
    ],
    [],
  );

  return (
    <DataView.Root
      maxHeight
      data={orders}
      columns={columns}
      initialPageSize={5}
    >
      <DataView.Header title={`Đơn hàng gần đây (${orders.length})`} />
      <DataView.Toolbar searchPlaceholder="Tìm theo mã đơn hoặc trạng thái..." />
      <DataView.FilterChips />
      <DataView.Content<RecentOrder>
        emptyMessage="Khách chưa có đơn hàng nào."
        onRowClick={(row) => navigate(`/orders/list/${row.orderId}`)}
      />
      <DataView.Pagination />
    </DataView.Root>
  );
}

