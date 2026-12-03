import * as React from "react";
import { MagnifyingGlass } from "@phosphor-icons/react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/cn";
import { groupPermissionsByModule } from "../utils";

export interface PermissionChecklistProps {
  allPermissions: string[];
  selected: Set<string>;
  disabled?: boolean;
  onToggle: (perm: string) => void;
  onToggleGroup?: (items: string[], selectAll: boolean) => void;
  scrollable?: boolean;
}

export function PermissionChecklist({
  allPermissions,
  selected,
  disabled,
  onToggle,
  onToggleGroup,
  scrollable = false,
}: PermissionChecklistProps) {
  const [search, setSearch] = React.useState("");
  const normalized = search.trim().toLowerCase();

  const grouped = React.useMemo(() => {
    const groups = groupPermissionsByModule(allPermissions);
    if (!normalized) return groups;
    return groups
      .map((g) => ({
        module: g.module,
        items: g.items.filter(
          (p) =>
            p.toLowerCase().includes(normalized) ||
            g.module.toLowerCase().includes(normalized),
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [allPermissions, normalized]);

  return (
    <div className="space-y-3">
      <div className="relative">
        <MagnifyingGlass
          className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-foreground-subtle"
          aria-hidden="true"
        />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Lọc nhanh theo tên module hoặc permission..."
          aria-label="Lọc danh sách quyền"
          className="pl-8 text-xs"
        />
      </div>

      {grouped.length === 0 ? (
        <div className="py-8 text-center text-xs text-foreground-subtle">
          Không tìm thấy quyền phù hợp với &ldquo;{search}&rdquo;.
        </div>
      ) : (
        <div
          className={cn(
            "grid grid-cols-1 gap-3 md:grid-cols-2",
            scrollable && "max-h-[440px] overflow-y-auto pr-1",
          )}
        >
          {grouped.map((group) => {
            const selectedCount = group.items.filter((p) =>
              selected.has(p),
            ).length;
            const allSelected =
              group.items.length > 0 && selectedCount === group.items.length;

            return (
              <div
                key={group.module}
                className="rounded-md border border-border bg-surface-subtle p-3"
              >
                <div className="mb-2 flex items-center justify-between gap-2 border-b border-border-subtle pb-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="truncate text-xs font-semibold uppercase tracking-wide text-foreground">
                      {group.module}
                    </span>
                    <span className="rounded-pill bg-surface px-1.5 py-0.5 font-mono text-[10px] font-medium text-foreground-muted tabular-nums">
                      {selectedCount}/{group.items.length}
                    </span>
                  </div>
                  {!disabled && onToggleGroup && (
                    <button
                      type="button"
                      onClick={() => onToggleGroup(group.items, !allSelected)}
                      className="shrink-0 text-[11px] font-medium text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring rounded"
                    >
                      {allSelected ? "Bỏ hết" : "Chọn hết"}
                    </button>
                  )}
                </div>
                <div className="space-y-1.5">
                  {group.items.map((perm) => {
                    const label = perm.split(".").slice(2).join(".") || perm;
                    return (
                      <label
                        key={perm}
                        className={cn(
                          "flex items-center gap-2 rounded-sm px-2 py-1 text-xs text-foreground",
                          disabled
                            ? "cursor-not-allowed opacity-70"
                            : "cursor-pointer hover:bg-surface-hover",
                        )}
                      >
                        <Checkbox
                          disabled={disabled}
                          checked={selected.has(perm)}
                          onCheckedChange={() => onToggle(perm)}
                        />
                        <span className="font-mono">{label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
