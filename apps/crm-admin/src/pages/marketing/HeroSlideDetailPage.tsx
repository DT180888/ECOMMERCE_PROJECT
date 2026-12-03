import * as React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Eye,
  EyeSlash,
  FloppyDisk,
  Trash,
} from "@phosphor-icons/react";
import { PERMISSIONS } from "@/app/navigation";
import { useAuthStore } from "@/features/auth";
import { catalogApi } from "@/features/catalog";
import {
  BannerActionUrlPicker,
  HeroPreviewCanvas,
  marketingApi,
  type HeroSlideAssets,
  type HeroSlideDto,
  type UpsertHeroSlidePayload,
} from "@/features/marketing";
import { toast } from "@/lib/toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { StickyPageBar } from "@/components/ui/page-header";

interface BannerFormState {
  titleText: string;
  brandText: string;
  tagText: string;
  priceText: string;
  actionUrl: string;
  sortOrder: number;
  fullscreenDesktopUrl: string;
  fullscreenMobileUrl: string;
}

const EMPTY_FORM: BannerFormState = {
  titleText: "",
  brandText: "",
  tagText: "",
  priceText: "",
  actionUrl: "/catalog",
  sortOrder: 1,
  fullscreenDesktopUrl: "",
  fullscreenMobileUrl: "",
};

function toFormState(slide: HeroSlideDto): BannerFormState {
  return {
    titleText: slide.titleText || "",
    brandText: slide.brandText || "",
    tagText: slide.tagText || "",
    priceText: slide.priceText || "",
    actionUrl: slide.actionUrl || "/catalog",
    sortOrder: slide.sortOrder ?? 1,
    fullscreenDesktopUrl:
      slide.assets?.fullscreenDesktop?.url ||
      slide.assets?.bannerDesktop?.url ||
      "",
    fullscreenMobileUrl:
      slide.assets?.fullscreenMobile?.url ||
      slide.assets?.bannerMobile?.url ||
      "",
  };
}

function toAssetsPayload(form: BannerFormState): HeroSlideAssets {
  const desktopUrl = form.fullscreenDesktopUrl.trim();
  const mobileUrl = form.fullscreenMobileUrl.trim() || desktopUrl;

  return {
    fullscreenDesktop: { type: "image", url: desktopUrl },
    fullscreenMobile: { type: "image", url: mobileUrl },
    bannerDesktop: { type: "image", url: desktopUrl },
    bannerMobile: { type: "image", url: mobileUrl },
  };
}

export function HeroSlideDetailPage() {
  const navigate = useNavigate();
  const { bannerId } = useParams();
  const isCreate = !bannerId || bannerId === "new";
  const numericId = !isCreate ? Number(bannerId) : NaN;

  const queryClient = useQueryClient();
  const hasPermission = useAuthStore((s) => s.hasPermission);
  const canCreate = hasPermission(PERMISSIONS.Products.Create);
  const canEdit = hasPermission(PERMISSIONS.Products.Edit);
  const canDelete = hasPermission(PERMISSIONS.Products.Delete);
  const canSave = isCreate ? canCreate : canEdit;

  const [form, setForm] = React.useState<BannerFormState>(EMPTY_FORM);
  const [hydratedId, setHydratedId] = React.useState<number | null>(null);
  const [uploadingMode, setUploadingMode] = React.useState<
    "desktop" | "mobile" | null
  >(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = React.useState(false);

  const slidesQuery = useQuery({
    queryKey: ["marketing", "hero-slides", "all-for-editor"],
    queryFn: () =>
      marketingApi.listHeroSlides({
        page: 1,
        size: 100,
        sortBy: "sortorder",
        sortDir: "asc",
      }),
  });

  const existingSlide = React.useMemo(() => {
    if (isCreate || Number.isNaN(numericId)) return null;
    return (
      slidesQuery.data?.items.find((item) => item.id === numericId) ?? null
    );
  }, [isCreate, numericId, slidesQuery.data?.items]);

  React.useEffect(() => {
    if (isCreate) {
      if (slidesQuery.data && hydratedId === null) {
        setForm({
          ...EMPTY_FORM,
          sortOrder: (slidesQuery.data.total ?? 0) + 1,
        });
        setHydratedId(-1);
      }
      return;
    }

    if (existingSlide && hydratedId !== existingSlide.id) {
      setForm(toFormState(existingSlide));
      setHydratedId(existingSlide.id);
    }
  }, [isCreate, existingSlide, slidesQuery.data, hydratedId]);

  const invalidateAll = async () => {
    await queryClient.invalidateQueries({
      queryKey: ["marketing", "hero-slides"],
    });
  };

  const saveMutation = useMutation({
    mutationFn: async (payload: UpsertHeroSlidePayload) => {
      if (isCreate) {
        return marketingApi.createHeroSlide(payload);
      }
      await marketingApi.updateHeroSlide(numericId, payload);
      return { id: numericId };
    },
    onSuccess: async (res) => {
      toast(
        isCreate ? "Đã tạo banner mới." : "Đã lưu thay đổi banner.",
        "success"
      );
      await invalidateAll();
      if (isCreate && res?.id) {
        navigate(`/marketing/banners/${res.id}`, { replace: true });
      }
    },
    onError: (err) => {
      toast(
        err instanceof Error ? err.message : "Không thể lưu banner.",
        "error"
      );
    },
  });

  const toggleMutation = useMutation({
    mutationFn: () => marketingApi.toggleHeroSlideStatus(numericId),
    onSuccess: async () => {
      toast("Đã cập nhật trạng thái hiển thị.", "success");
      await invalidateAll();
    },
    onError: (err) => {
      toast(
        err instanceof Error ? err.message : "Không thể đổi trạng thái.",
        "error"
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => marketingApi.deleteHeroSlide(numericId),
    onSuccess: async () => {
      toast("Đã xóa banner.", "success");
      setDeleteConfirmOpen(false);
      await invalidateAll();
      navigate("/marketing/banners", { replace: true });
    },
    onError: (err) => {
      toast(
        err instanceof Error ? err.message : "Không thể xóa banner.",
        "error"
      );
    },
  });

  const handleUpload = async (mode: "desktop" | "mobile", file?: File) => {
    if (!file) return;
    setUploadingMode(mode);
    try {
      const uploaded = await catalogApi.uploadTempImages([file]);
      const url = uploaded[0]?.url;
      if (!url) {
        toast("Không nhận được đường dẫn ảnh sau khi tải lên.", "error");
        return;
      }
      setForm((prev) =>
        mode === "desktop"
          ? { ...prev, fullscreenDesktopUrl: url }
          : { ...prev, fullscreenMobileUrl: url }
      );
      toast("Đã tải ảnh lên thành công.", "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Tải ảnh thất bại.", "error");
    } finally {
      setUploadingMode(null);
    }
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/marketing/banners");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSave) return;
    if (!form.titleText.trim()) {
      toast("Vui lòng nhập tiêu đề banner.", "error");
      return;
    }
    if (!form.fullscreenDesktopUrl.trim()) {
      toast("Vui lòng chọn ảnh cho chế độ Desktop (16:9).", "error");
      return;
    }
    saveMutation.mutate({
      titleText: form.titleText.trim(),
      brandText: form.brandText.trim(),
      tagText: form.tagText.trim() || null,
      priceText: form.priceText.trim() || null,
      actionUrl: form.actionUrl.trim() || "/catalog",
      sortOrder: Number.isFinite(form.sortOrder) ? form.sortOrder : 1,
      assets: toAssetsPayload(form),
    });
  };

  if (!isCreate && slidesQuery.isLoading) {
    return (
      <div className="space-y-5">
        <div className="h-9 w-48 animate-pulse rounded-md bg-surface-subtle" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="h-80 animate-pulse rounded-lg border border-border bg-surface lg:col-span-2" />
          <div className="h-80 animate-pulse rounded-lg border border-border bg-surface" />
        </div>
      </div>
    );
  }

  if (!isCreate && !slidesQuery.isLoading && !existingSlide) {
    return (
      <div className="space-y-4">
        <Button variant="outline" size="sm" onClick={handleBack}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Quay lại danh sách
        </Button>
        <Card>
          <CardContent className="py-12 text-center text-sm text-foreground-subtle">
            Không tìm thấy banner #{bannerId}.
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <StickyPageBar
        onBack={handleBack}
        title={
          isCreate
            ? "Thêm banner mới"
            : existingSlide?.titleText || `Banner #${existingSlide?.id}`
        }
        badges={
          !isCreate && existingSlide ? (
            <>
              <span className="font-mono text-xs text-foreground-subtle">
                #{existingSlide.id}
              </span>
              <Badge
                dot
                variant={existingSlide.isActive ? "success" : "neutral"}
              >
                {existingSlide.isActive ? "Đang hiển thị" : "Đang ẩn"}
              </Badge>
            </>
          ) : undefined
        }
        // subtitle="Thiết lập ảnh Desktop (16:9), Mobile (4:5) và nội dung chiến dịch hiển thị trên Storefront."
        actions={
          <>
            {!isCreate && existingSlide && canEdit && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={toggleMutation.isPending}
                onClick={() => toggleMutation.mutate()}
              >
                {existingSlide.isActive ? (
                  <>
                    <EyeSlash className="h-4 w-4" aria-hidden="true" />
                    Ẩn banner
                  </>
                ) : (
                  <>
                    <Eye className="h-4 w-4" aria-hidden="true" />
                    Hiện banner
                  </>
                )}
              </Button>
            )}
            {!isCreate && existingSlide && canDelete && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="text-danger hover:bg-danger-bg"
                onClick={() => setDeleteConfirmOpen(true)}
              >
                <Trash className="h-4 w-4" aria-hidden="true" />
                Xóa
              </Button>
            )}
            {canSave && (
              <Button
                type="submit"
                form="hero-slide-form"
                variant="primary"
                size="sm"
                disabled={saveMutation.isPending}
              >
                <FloppyDisk className="h-4 w-4" aria-hidden="true" />
                {saveMutation.isPending
                  ? "Đang lưu..."
                  : isCreate
                    ? "Tạo banner"
                    : "Lưu thay đổi"}
              </Button>
            )}
          </>
        }
      />

      <form
        id="hero-slide-form"
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-6 lg:grid-cols-3"
      >
        {/* Left 2/3: Side-by-Side Desktop (16:9) & Mobile (4:5) Preview + Upload */}
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Hình ảnh &amp; Xem trước trực tiếp</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-xs text-foreground-muted">
                Hiển thị đồng thời bản Desktop (16:9) và Mobile (4:5) — nhấn trực tiếp lên từng khung để tải hoặc thay ảnh.
              </p>

              <div className="flex flex-col gap-5 md:flex-row md:items-start">
                <HeroPreviewCanvas
                  mode="desktop"
                  imageUrl={form.fullscreenDesktopUrl.trim()}
                  hasOwnImage={Boolean(form.fullscreenDesktopUrl.trim())}
                  canEdit={canSave}
                  isUploading={uploadingMode === "desktop"}
                  titleText={form.titleText}
                  brandText={form.brandText}
                  tagText={form.tagText}
                  priceText={form.priceText}
                  onUploadFile={(file) => void handleUpload("desktop", file)}
                  onClearImage={() =>
                    setForm((prev) => ({ ...prev, fullscreenDesktopUrl: "" }))
                  }
                />

                <HeroPreviewCanvas
                  mode="mobile"
                  imageUrl={
                    form.fullscreenMobileUrl.trim() ||
                    form.fullscreenDesktopUrl.trim()
                  }
                  hasOwnImage={Boolean(form.fullscreenMobileUrl.trim())}
                  isFallback={
                    !form.fullscreenMobileUrl.trim() &&
                    Boolean(form.fullscreenDesktopUrl.trim())
                  }
                  canEdit={canSave}
                  isUploading={uploadingMode === "mobile"}
                  titleText={form.titleText}
                  brandText={form.brandText}
                  tagText={form.tagText}
                  priceText={form.priceText}
                  onUploadFile={(file) => void handleUpload("mobile", file)}
                  onClearImage={() =>
                    setForm((prev) => ({ ...prev, fullscreenMobileUrl: "" }))
                  }
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right 1/3: Campaign Info & Action URL */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Thông tin chiến dịch</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-foreground-muted">
                  Tiêu đề chính <span className="text-danger">*</span>
                </label>
                <Input
                  value={form.titleText}
                  disabled={!canSave}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, titleText: e.target.value }))
                  }
                  placeholder="Ví dụ: Bộ sưu tập Thu Đông 2026"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-foreground-muted">
                    Nhãn thương hiệu
                  </label>
                  <Input
                    value={form.brandText}
                    disabled={!canSave}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, brandText: e.target.value }))
                    }
                    placeholder="Minimalism Studio"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-foreground-muted">
                    Tag chiến dịch
                  </label>
                  <Input
                    value={form.tagText}
                    disabled={!canSave}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, tagText: e.target.value }))
                    }
                    placeholder="New Arrival"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                <div className="space-y-1.5 sm:col-span-2 lg:col-span-1 xl:col-span-2">
                  <label className="block text-xs font-medium text-foreground-muted">
                    Dòng giá / Mô tả ngắn
                  </label>
                  <Input
                    value={form.priceText}
                    disabled={!canSave}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, priceText: e.target.value }))
                    }
                    placeholder="Từ 490.000₫"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-foreground-muted">
                    Thứ tự
                  </label>
                  <Input
                    type="number"
                    min={0}
                    disabled={!canSave}
                    value={form.sortOrder}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        sortOrder: Number(e.target.value) || 0,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-foreground-muted">
                  Đích đến khi nhấn nút
                </label>
                <BannerActionUrlPicker
                  value={form.actionUrl}
                  disabled={!canSave}
                  onChange={(nextUrl) =>
                    setForm((f) => ({ ...f, actionUrl: nextUrl }))
                  }
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </form>

      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent
          title="Xác nhận xóa banner"
          description={`Bạn có chắc muốn xóa vĩnh viễn banner "${existingSlide?.titleText ?? ""}"? Hành động này không thể hoàn tác.`}
        >
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteConfirmOpen(false)}
            >
              Hủy
            </Button>
            <Button
              type="button"
              variant="danger"
              disabled={deleteMutation.isPending}
              onClick={() => deleteMutation.mutate()}
            >
              {deleteMutation.isPending ? "Đang xóa..." : "Xóa banner"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
