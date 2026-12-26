import { useState } from "react";
import { Link } from "react-router-dom";
import { Heart } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmActionDialog } from "@/features/account";
import { toast } from "@/lib/toast";
import { WishlistGrid, useWishlistStore } from "@/features/wishlist";

export default function WishlistPage() {
  const count = useWishlistStore((s) => s.items.length);
  const clear = useWishlistStore((s) => s.clear);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  return (
    <>
      <h1 className="sr-only">Sản phẩm yêu thích ({count})</h1>
      <div className="flex flex-col gap-3 sm:gap-4">

      {count > 0 && (
        <div className="flex items-center justify-between gap-3 rounded-none border-x-0 border-y border-border bg-surface px-4 py-2.5 shadow-card sm:rounded-lg sm:border">
          <span className="price-text text-sm font-medium text-foreground-muted">
            Đang lưu <strong className="text-foreground">{count}</strong> sản phẩm
          </span>
          <Button
            variant="ghost"
            size="sm"
            className="text-danger hover:bg-danger-bg hover:text-danger"
            onClick={() => setConfirmClearOpen(true)}
          >
            Xóa tất cả
          </Button>
        </div>
      )}

      {count === 0 ? (
        <div className="mobile-bleed-surface">
          <EmptyState
            icon={<Heart className="h-6 w-6" />}
            title="Chưa có sản phẩm yêu thích"
            description="Nhấn biểu tượng trái tim trên sản phẩm bất kỳ để lưu vào danh sách của bạn."
            action={
              <Button asChild>
                <Link to="/catalog">Khám phá sản phẩm</Link>
              </Button>
            }
          />
        </div>
      ) : (
        <div className="px-4 sm:px-0">
          <WishlistGrid />
        </div>
      )}

      <ConfirmActionDialog
        open={confirmClearOpen}
        onOpenChange={setConfirmClearOpen}
        title="Xóa tất cả sản phẩm yêu thích?"
        description={`Toàn bộ ${count} sản phẩm trong danh sách yêu thích sẽ bị xóa và không thể khôi phục.`}
        confirmLabel="Xóa tất cả"
        variant="danger"
        onConfirm={() => {
          clear();
          setConfirmClearOpen(false);
          toast.info("Đã làm trống danh sách yêu thích.");
        }}
      />
      </div>
    </>
  );
}
