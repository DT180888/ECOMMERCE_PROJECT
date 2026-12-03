import * as React from "react";
import {
  ArrowRight,
  Desktop,
  DeviceMobile,
  Image as ImageIcon,
  UploadSimple,
  X,
} from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { resolveAssetUrl } from "@/lib/format";

export interface HeroPreviewCanvasProps {
  mode: "desktop" | "mobile";
  imageUrl: string;
  hasOwnImage: boolean;
  isFallback?: boolean;
  canEdit: boolean;
  isUploading: boolean;
  titleText: string;
  brandText: string;
  tagText: string;
  priceText: string;
  onUploadFile: (file: File) => void;
  onClearImage: () => void;
}

export function HeroPreviewCanvas({
  mode,
  imageUrl,
  hasOwnImage,
  isFallback = false,
  canEdit,
  isUploading,
  titleText,
  brandText,
  tagText,
  priceText,
  onUploadFile,
  onClearImage,
}: HeroPreviewCanvasProps) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const isDesktop = mode === "desktop";

  return (
    <div
      className={cn("space-y-2", isDesktop ? "min-w-0 flex-1" : "w-52 shrink-0")}
    >
      <div className="flex items-center justify-between text-xs text-foreground-muted">
        <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
          {isDesktop ? (
            <Desktop className="h-3.5 w-3.5" />
          ) : (
            <DeviceMobile className="h-3.5 w-3.5" />
          )}
          <span>{isDesktop ? "Desktop (16:9)" : "Mobile (4:5)"}</span>
        </span>
        {isFallback && (
          <span className="text-[11px] text-foreground-subtle">
            Đang dùng ảnh Desktop
          </span>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        disabled={!canEdit || isUploading}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onUploadFile(file);
          e.target.value = "";
        }}
      />

      <div
        className={cn(
          "relative overflow-hidden rounded-md bg-zinc-950 text-white",
          isDesktop ? "aspect-[16/9] w-full" : "aspect-[4/5] w-full"
        )}
      >
        {imageUrl ? (
          <img
            src={resolveAssetUrl(imageUrl)}
            alt={isDesktop ? "Xem trước Desktop" : "Xem trước Mobile"}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        ) : (
          <button
            type="button"
            disabled={!canEdit}
            onClick={() => inputRef.current?.click()}
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center text-zinc-400 transition-colors hover:text-white cursor-pointer"
          >
            <ImageIcon className="h-8 w-8" />
            <span className="text-xs font-medium">
              Tải ảnh {isDesktop ? "Desktop (16:9)" : "Mobile (4:5)"}
            </span>
          </button>
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10"
        />

        {canEdit && (
          <div className="absolute right-2.5 top-2.5 z-20 flex items-center gap-1.5">
            <button
              type="button"
              disabled={isUploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-white/25 bg-black/60 px-2.5 text-[11px] font-medium text-white backdrop-blur-md transition-colors hover:bg-black/80 cursor-pointer"
            >
              <UploadSimple className="h-3.5 w-3.5" />
              <span>
                {isUploading
                  ? "Đang tải..."
                  : hasOwnImage
                    ? "Đổi ảnh"
                    : "Tải ảnh"}
              </span>
            </button>

            {hasOwnImage && (
              <button
                type="button"
                aria-label={isDesktop ? "Xóa ảnh Desktop" : "Xóa ảnh Mobile"}
                onClick={onClearImage}
                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/25 bg-black/60 text-white backdrop-blur-md transition-colors hover:bg-black/80 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}

        <div className="pointer-events-none relative z-10 flex h-full flex-col justify-end p-4 sm:p-5">
          <div className="space-y-1">
            {(brandText || tagText) && (
              <p className="line-clamp-1 text-[10px] font-medium text-white/80 sm:text-[11px]">
                {[brandText, tagText].filter(Boolean).join(" · ")}
              </p>
            )}
            <p
              className={cn(
                "line-clamp-2 font-semibold leading-tight tracking-tight text-white",
                isDesktop ? "text-lg sm:text-2xl" : "text-base"
              )}
            >
              {titleText.trim() || "Tiêu đề chiến dịch"}
            </p>
            {priceText && (
              <p className="line-clamp-1 text-[11px] text-white/85">
                {priceText}
              </p>
            )}
            <div className="pt-1.5">
              <span className="inline-flex items-center gap-1 rounded bg-white px-2.5 py-1 text-[10px] font-medium text-zinc-950 sm:text-[11px]">
                <span>Khám phá bộ sưu tập</span>
                <ArrowRight className="h-3 w-3" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
