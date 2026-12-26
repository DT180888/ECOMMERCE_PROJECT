import { Lock, ShieldCheck, Trash } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CardListSkeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/cn";
import { LOCKED_CORE_ROLES } from "../utils";

export interface RolesListCardProps {
  roles: string[];
  isLoading: boolean;
  selectedRole: string | null;
  isDeleting: boolean;
  onSelectRole: (role: string) => void;
  onRequestDeleteRole: (role: string) => void;
}

export function RolesListCard({
  roles,
  isLoading,
  selectedRole,
  isDeleting,
  onSelectRole,
  onRequestDeleteRole,
}: RolesListCardProps) {
  return (
    <Card className="lg:col-span-4 lg:sticky lg:top-4 lg:self-start">
      <CardHeader>
        <div>
          <CardTitle>Danh sách vai trò</CardTitle>
          <CardDescription>
            Chọn vai trò để xem hoặc chỉnh ma trận quyền
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {isLoading ? (
          <CardListSkeleton count={4} itemClassName="h-11" />
        ) : (
          roles.map((role) => {
            const locked = LOCKED_CORE_ROLES.has(role);
            const active = selectedRole === role;
            return (
              <div
                key={role}
                className={cn(
                  "flex items-center justify-between rounded-xl px-3.5 py-2.5 transition-all",
                  active
                    ? "bg-primary-soft ring-2 ring-primary"
                    : "bg-surface-subtle hover:bg-surface-hover",
                )}
              >
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectRole(role)}
                  className="flex flex-1 cursor-pointer items-center gap-2 rounded text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                >
                  <ShieldCheck
                    className={cn(
                      "h-4 w-4 shrink-0",
                      active ? "text-primary-ink" : "text-foreground-subtle",
                    )}
                    aria-hidden="true"
                  />
                  <span className="text-sm font-semibold text-foreground">
                    {role}
                  </span>
                  {locked && (
                    <Badge variant="neutral">
                      <Lock className="h-3 w-3" aria-hidden="true" />
                      Lõi
                    </Badge>
                  )}
                </button>
                {!locked && (
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Xóa vai trò ${role}`}
                    disabled={isDeleting}
                    onClick={() => onRequestDeleteRole(role)}
                  >
                    <Trash
                      className="h-4 w-4 text-danger"
                      aria-hidden="true"
                    />
                  </Button>
                )}
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
