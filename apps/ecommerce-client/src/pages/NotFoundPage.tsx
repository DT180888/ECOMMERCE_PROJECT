import { Link } from "react-router-dom";
import { Compass } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export default function NotFoundPage() {
  return (
    <div className="store-container py-16 lg:py-24">
      <EmptyState
        icon={<Compass className="h-6 w-6" />}
        title="Không tìm thấy trang"
        description="Đường dẫn bạn truy cập không tồn tại hoặc đã được thay đổi."
        action={
          <Button asChild>
            <Link to="/">Quay về trang chủ</Link>
          </Button>
        }
      />
    </div>
  );
}
