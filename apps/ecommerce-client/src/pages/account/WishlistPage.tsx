import { Link } from "react-router-dom";
import { Heart } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { toast } from "@/lib/toast";
import { WishlistGrid, useWishlistStore } from "@/features/wishlist";

export default function WishlistPage() {
  const count = useWishlistStore((s) => s.items.length);
  const clear = useWishlistStore((s) => s.clear);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            Sản phẩm yêu thích ({count})
          </h1>
          <p className="mt-1 text-sm text-foreground-muted">
            Lưu giữ những thiết kế bạn quan tâm để dễ dàng chọn kích cỡ và mua sau.
          </p>
        </div>

        {count > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              clear();
              toast.info("Đã làm trống danh sách yêu thích.");
            }}
          >
            Xóa tất cả
          </Button>
        )}
      </div>

      {count === 0 ? (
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
      ) : (
        <WishlistGrid />
      )}
    </div>
  );
}
