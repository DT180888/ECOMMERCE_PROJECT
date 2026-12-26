import * as React from "react";
import { MagnifyingGlass } from "@phosphor-icons/react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/cn";
import { normalizeVi } from "@/lib/text";
import {
  getPermissionLabel,
  getPermissionModuleLabel,
} from "../permission-labels";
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
  const normalized = normalizeVi(search);

  const grouped = React.useMemo(() => {
    const groups = groupPermissionsByModule(allPermissions);
    if (!normalized) return groups;
    return groups
      .map((g) => {
        const modLabel = normalizeVi(getPermissionModuleLabel(g.module));
        const modKey = normalizeVi(g.module);
        return {
          module: g.module,
          items: g.items.filter(
            (p) =>
              normalizeVi(getPermissionLabel(p)).includes(normalized) ||
              normalizeVi(p).includes(normalized) ||
              modLabel.includes(normalized) ||
              modKey.includes(normalized),
          ),
        };
      })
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
          placeholder="Lọc nhanh theo tên nhóm hoặc quyền..."
          aria-label="Lọc danh sách quyền"
          className="pl-8 text-xs"
        />
      </div>

      {grouped.length === 0 ? (
        <div className="rounded-xl bg-surface-subtle py-8 text-center text-xs text-foreground-subtle">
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
                className="rounded-xl bg-surface-subtle p-3.5"
              >
                <div className="mb-2.5 flex items-center justify-between gap-2 pb-1">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span className="truncate text-xs font-semibold text-foreground">
                      {getPermissionModuleLabel(group.module)}
                    </span>
                    <span className="rounded-full bg-surface px-2 py-0.5 font-mono text-[10px] font-medium tabular-nums text-foreground-muted">
                      {selectedCount}/{group.items.length}
                    </span>
                  </div>
                  {!disabled && onToggleGroup && (
                    <button
                      type="button"
                      onClick={() => onToggleGroup(group.items, !allSelected)}
                      className="shrink-0 cursor-pointer rounded text-[11px] font-medium text-primary-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                    >
                      {allSelected ? "Bỏ hết" : "Chọn hết"}
                    </button>
                  )}
                </div>
                <div className="space-y-1">
                  {group.items.map((perm) => {
                    const code = perm.split(".").slice(2).join(".") || perm;
                    return (
                      <label
                        key={perm}
                        className={cn(
                          "flex items-start gap-2 rounded-lg px-2 py-1.5 text-xs text-foreground transition-colors",
                          disabled
                            ? "cursor-not-allowed opacity-70"
                            : "cursor-pointer hover:bg-surface-hover",
                        )}
                      >
                        <Checkbox
                          className="mt-0.5"
                          disabled={disabled}
                          checked={selected.has(perm)}
                          onCheckedChange={() => onToggle(perm)}
                        />
                        <div className="min-w-0 leading-tight">
                          <div className="font-medium text-foreground">
                            {getPermissionLabel(perm)}
                          </div>
                          <div className="font-mono text-[10px] text-foreground-subtle">
                            {code}
                          </div>
                        </div>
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
