import * as React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { toast } from "@/lib/toast";
import { securityApi } from "../api";

export interface CreateRoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (roleName: string) => void;
}

export function CreateRoleDialog({
  open,
  onOpenChange,
  onCreated,
}: CreateRoleDialogProps) {
  const queryClient = useQueryClient();
  const [newRoleName, setNewRoleName] = React.useState("");

  const createRoleMutation = useMutation({
    mutationFn: () => securityApi.createRole(newRoleName.trim()),
    onSuccess: () => {
      const created = newRoleName.trim();
      toast.success(`Đã tạo vai trò ${created}`);
      onCreated(created);
      setNewRoleName("");
      onOpenChange(false);
      void queryClient.invalidateQueries({ queryKey: ["security", "roles"] });
    },
    onError: (err) =>
      toast.error(
        err instanceof Error ? err.message : "Tạo vai trò thất bại",
      ),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title="Tạo vai trò mới">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newRoleName.trim()) return;
            createRoleMutation.mutate();
          }}
          className="space-y-4"
        >
          <div>
            <label
              htmlFor="new-role-name"
              className="mb-1 block text-xs font-medium text-foreground-muted"
            >
              Tên vai trò (VD: Staff, CSKH, Warehouse)
            </label>
            <Input
              id="new-role-name"
              required
              value={newRoleName}
              onChange={(e) => setNewRoleName(e.target.value)}
              placeholder="CSKH"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              variant="cta"
              disabled={createRoleMutation.isPending}
            >
              Tạo vai trò
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export interface DeleteRoleDialogProps {
  roleName: string | null;
  isPending: boolean;
  onClose: () => void;
  onConfirm: (roleName: string) => void;
}

export function DeleteRoleDialog({
  roleName,
  isPending,
  onClose,
  onConfirm,
}: DeleteRoleDialogProps) {
  return (
    <Dialog
      open={Boolean(roleName)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        title="Xác nhận xóa vai trò"
        description={`Bạn có chắc muốn xóa vai trò "${roleName}"? Các tài khoản đang gắn vai trò này có thể bị mất quyền truy cập.`}
      >
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Hủy
          </Button>
          <Button
            variant="danger"
            disabled={isPending}
            onClick={() => {
              if (roleName) {
                onConfirm(roleName);
              }
            }}
          >
            {isPending ? "Đang xóa..." : "Xóa vai trò"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
