import {
  ClockCountdown,
  CookingPot,
  Gift,
  Leaf,
  Package,
  SealCheck,
  SquaresFour,
  Tag,
} from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import {
  CAMPAIGN_PRESETS,
  type CampaignPreset,
  type CampaignTemplateKey,
} from "./campaign-presets";

const PRESET_ICONS: Record<CampaignTemplateKey, typeof Package> = {
  combo_bundle: Package,
  flash_happy_hour: ClockCountdown,
  bogo_deal: Gift,
  category_sale: SquaresFour,
  product_sale: Tag,
  curated_collection: CookingPot,
  brand_spotlight: SealCheck,
  smart_fefo_feed: Leaf,
};

const TONE_BADGE_STYLES: Record<CampaignPreset["defaultThemeTone"], string> = {
  botanical: "bg-emerald-500/15 text-emerald-700 border-emerald-500/25",
  crimson: "bg-rose-500/15 text-rose-700 border-rose-500/25",
  nori: "bg-slate-800/10 text-slate-800 border-slate-800/20",
};

export interface CampaignTemplatePickerProps {
  value: string;
  disabled?: boolean;
  onSelect: (preset: CampaignPreset) => void;
}

export function CampaignTemplatePicker({
  value,
  disabled = false,
  onSelect,
}: CampaignTemplatePickerProps) {
  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
      {CAMPAIGN_PRESETS.map((preset) => {
        const Icon = PRESET_ICONS[preset.key];
        const isSelected = value === preset.key;

        return (
          <button
            key={preset.key}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(preset)}
            className={cn(
              "group flex flex-col justify-between gap-2.5 rounded-xl border p-3.5 text-left transition-all",
              isSelected
                ? "border-primary bg-primary/5 ring-1 ring-primary"
                : "border-border bg-card hover:border-foreground/30 hover:bg-muted/40",
              disabled && "cursor-not-allowed opacity-60",
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <span
                className={cn(
                  "inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors",
                  isSelected
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-foreground-muted group-hover:text-foreground",
                )}
              >
                <Icon className="h-4 w-4" weight="duotone" />
              </span>

              <span
                className={cn(
                  "rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                  TONE_BADGE_STYLES[preset.defaultThemeTone],
                )}
              >
                {preset.badgePreview}
              </span>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-semibold text-foreground">
                {preset.label}
              </p>
              <p className="line-clamp-2 text-[11px] leading-relaxed text-foreground-subtle">
                {preset.shortDesc}
              </p>
              <p className="pt-0.5 font-mono text-[10px] font-medium text-primary">
                {preset.layoutHint}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
