import * as React from "react";
import { MagicWand, Plus, Trash, X } from "@phosphor-icons/react";
import type { AttributeDto } from "@/services/catalogApi";
import { formatCurrency } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface GeneratedSkuOption {
  attributeId: number;
  attributeName: string;
  value: string;
}

export interface GeneratedSkuRow {
  skuCode: string;
  priceMinor: number;
  isActive: boolean;
  options: GeneratedSkuOption[];
}

interface AttributeDraftRow {
  attributeId: number;
  values: string[];
  inputDraft: string;
}

interface RowOverride {
  selected?: boolean;
  skuCode?: string;
  priceMinor?: number;
}

function toSkuToken(raw: string): string {
  return raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function buildCartesian(
  groups: Array<{ attributeId: number; attributeName: string; values: string[] }>,
): GeneratedSkuOption[][] {
  if (groups.length === 0) return [];
  return groups.reduce<GeneratedSkuOption[][]>(
    (acc, group) => {
      const next: GeneratedSkuOption[][] = [];
      for (const combo of acc) {
        for (const val of group.values) {
          next.push([
            ...combo,
            {
              attributeId: group.attributeId,
              attributeName: group.attributeName,
              value: val,
            },
          ]);
        }
      }
      return next;
    },
    [[]],
  );
}

function comboKey(options: GeneratedSkuOption[]): string {
  return options.map((o) => `${o.attributeId}:${o.value}`).join("|");
}

export interface VariantMatrixGeneratorProps {
  variantAttributes: AttributeDto[];
  defaultPrefix?: string;
  defaultPriceMinor?: number;
  existingSkuCodes?: string[];
  submitLabel?: string;
  isSubmitting?: boolean;
  onGenerate: (rows: GeneratedSkuRow[]) => void;
}

/**
 * Interactive Tag-Chip input + Live Review table for generating SKU variants
 */
export function VariantMatrixGenerator({
  variantAttributes,
  defaultPrefix = "SKU",
  defaultPriceMinor = 299000,
  existingSkuCodes = [],
  submitLabel,
  isSubmitting = false,
  onGenerate,
}: VariantMatrixGeneratorProps) {
  const [prefix, setPrefix] = React.useState(defaultPrefix);
  const [price, setPrice] = React.useState(String(defaultPriceMinor));
  const [attrRows, setAttrRows] = React.useState<AttributeDraftRow[]>([]);
  const [overrides, setOverrides] = React.useState<Record<string, RowOverride>>(
    {},
  );

  React.useEffect(() => {
    if (defaultPrefix && prefix === "SKU") {
      setPrefix(defaultPrefix);
    }
  }, [defaultPrefix, prefix]);

  React.useEffect(() => {
    if (attrRows.length === 0 && variantAttributes.length > 0) {
      setAttrRows([
        {
          attributeId: variantAttributes[0].attributeId,
          values: [],
          inputDraft: "",
        },
      ]);
    }
  }, [variantAttributes, attrRows.length]);

  const commitDraftValues = (rowIdx: number, rawText: string) => {
    const incoming = rawText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (incoming.length === 0) {
      setAttrRows((prev) =>
        prev.map((item, i) =>
          i === rowIdx ? { ...item, inputDraft: "" } : item,
        ),
      );
      return;
    }
    setAttrRows((prev) =>
      prev.map((item, i) => {
        if (i !== rowIdx) return item;
        const existingLower = new Set(item.values.map((v) => v.toLowerCase()));
        const uniqueNew = incoming.filter(
          (v) => !existingLower.has(v.toLowerCase()),
        );
        return {
          ...item,
          values: [...item.values, ...uniqueNew],
          inputDraft: "",
        };
      }),
    );
  };

  const removeChip = (rowIdx: number, valToRemove: string) => {
    setAttrRows((prev) =>
      prev.map((item, i) =>
        i === rowIdx
          ? {
              ...item,
              values: item.values.filter((v) => v !== valToRemove),
            }
          : item,
      ),
    );
  };

  const parsedGroups = React.useMemo(() => {
    return attrRows
      .map((row) => {
        const attr = variantAttributes.find(
          (a) => a.attributeId === row.attributeId,
        );
        return attr && row.values.length > 0
          ? {
              attributeId: attr.attributeId,
              attributeName: attr.name,
              values: row.values,
            }
          : null;
      })
      .filter((g): g is NonNullable<typeof g> => g !== null);
  }, [attrRows, variantAttributes]);

  const existingSet = React.useMemo(
    () => new Set(existingSkuCodes.map((c) => c.trim().toUpperCase())),
    [existingSkuCodes],
  );

  const previewRows = React.useMemo(() => {
    const combos = buildCartesian(parsedGroups);
    const cleanPrefix = (toSkuToken(prefix) || "SKU").slice(0, 24);
    const basePrice = Math.max(0, Number(price) || 0);

    return combos.map((options) => {
      const key = comboKey(options);
      const ov = overrides[key];
      const suffix = options
        .map((o) => toSkuToken(o.value))
        .filter(Boolean)
        .join("-");
      const defaultCode = (
        suffix ? `${cleanPrefix}-${suffix}` : cleanPrefix
      ).slice(0, 64);
      const skuCode = (ov?.skuCode ?? defaultCode).toUpperCase();
      const priceMinor = ov?.priceMinor ?? basePrice;
      const isDuplicate = existingSet.has(skuCode);
      const selected =
        ov?.selected !== undefined ? ov.selected : !isDuplicate;

      return {
        key,
        skuCode,
        priceMinor,
        options,
        isDuplicate,
        selected,
      };
    });
  }, [parsedGroups, prefix, price, overrides, existingSet]);

  const selectedValidRows = React.useMemo(
    () => previewRows.filter((r) => r.selected && !r.isDuplicate && r.skuCode.trim()),
    [previewRows],
  );

  const handleAddAttributeRow = () => {
    const used = new Set(attrRows.map((r) => r.attributeId));
    const nextAttr = variantAttributes.find((a) => !used.has(a.attributeId));
    if (!nextAttr) return;
    setAttrRows((prev) => [
      ...prev,
      { attributeId: nextAttr.attributeId, values: [], inputDraft: "" },
    ]);
  };

  const handleApplyAllPrice = () => {
    const basePrice = Math.max(0, Number(price) || 0);
    setOverrides((prev) => {
      const next = { ...prev };
      previewRows.forEach((r) => {
        next[r.key] = { ...next[r.key], priceMinor: basePrice };
      });
      return next;
    });
  };

  const handleConfirm = () => {
    if (selectedValidRows.length === 0) return;
    onGenerate(
      selectedValidRows.map((r) => ({
        skuCode: r.skuCode,
        priceMinor: r.priceMinor,
        isActive: true,
        options: r.options,
      })),
    );
  };

  if (variantAttributes.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border p-4 text-xs text-foreground-subtle">
        Chưa có thuộc tính biến thể nào. Hãy tạo thuộc tính (Màu sắc, Kích cỡ...) trong mục Danh mục & Thương hiệu.
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-lg border border-border bg-surface-subtle p-3.5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-semibold text-foreground">
            Nhập thuộc tính & Tự động sinh biến thể
          </div>
          <div className="text-[11px] text-foreground-subtle">
            Gõ giá trị rồi nhấn Enter hoặc dấu phẩy (,) để thêm nhanh
          </div>
        </div>
        {attrRows.length < variantAttributes.length && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAddAttributeRow}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Thêm thuộc tính
          </Button>
        )}
      </div>

      {/* Prefix & Default Price */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-foreground-muted">
            Tiền tố mã SKU
          </label>
          <Input
            value={prefix}
            onChange={(e) => setPrefix(e.target.value)}
            placeholder="VD: AT-COTTON"
            className="h-8 font-mono text-xs uppercase"
          />
        </div>
        <div>
          <label className="mb-1 block text-foreground-muted">
            Giá mặc định (VNĐ)
          </label>
          <div className="flex gap-1.5">
            <Input
              type="number"
              min={0}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="h-8 font-mono text-xs"
            />
            {previewRows.length > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleApplyAllPrice}
                title="Áp dụng giá mặc định cho toàn bộ bảng xem trước"
              >
                Áp tất cả
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Attribute Rows with Tag Chips */}
      <div className="space-y-2.5">
        {attrRows.map((row, idx) => (
          <div
            key={idx}
            className="flex flex-wrap items-start gap-2 rounded-md border border-border bg-surface p-2.5"
          >
            <Select
              value={String(row.attributeId)}
              onValueChange={(val) => {
                const nextId = Number(val);
                setAttrRows((prev) =>
                  prev.map((item, i) =>
                    i === idx ? { ...item, attributeId: nextId } : item,
                  ),
                );
              }}
            >
              <SelectTrigger className="h-8 w-36 shrink-0 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {variantAttributes.map((attr) => {
                  const usedElsewhere = attrRows.some(
                    (r, i) => i !== idx && r.attributeId === attr.attributeId,
                  );
                  return (
                    <SelectItem
                      key={attr.attributeId}
                      value={String(attr.attributeId)}
                      disabled={usedElsewhere}
                    >
                      {attr.name}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>

            <div className="flex flex-1 flex-wrap items-center gap-1.5 min-w-[220px]">
              {row.values.map((val) => (
                <span
                  key={val}
                  className="inline-flex items-center gap-1 rounded-pill border border-border bg-primary-soft px-2 py-0.5 text-xs font-medium text-primary-ink"
                >
                  <span>{val}</span>
                  <button
                    type="button"
                    onClick={() => removeChip(idx, val)}
                    aria-label={`Xóa giá trị ${val}`}
                    className="rounded p-0.5 hover:bg-surface cursor-pointer"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </span>
              ))}
              <Input
                value={row.inputDraft}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val.includes(",")) {
                    commitDraftValues(idx, val);
                  } else {
                    setAttrRows((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, inputDraft: val } : item,
                      ),
                    );
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    commitDraftValues(idx, row.inputDraft);
                  } else if (
                    e.key === "Backspace" &&
                    row.inputDraft === "" &&
                    row.values.length > 0
                  ) {
                    removeChip(idx, row.values[row.values.length - 1]);
                  }
                }}
                onBlur={() => {
                  if (row.inputDraft.trim()) {
                    commitDraftValues(idx, row.inputDraft);
                  }
                }}
                placeholder={
                  row.values.length === 0
                    ? "VD: Đen (Enter), Trắng (Enter)..."
                    : "Thêm giá trị..."
                }
                className="h-7 min-w-[140px] flex-1 border-0 px-1 text-xs shadow-none focus-visible:ring-0"
              />
            </div>

            {attrRows.length > 1 && (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Xóa thuộc tính"
                onClick={() =>
                  setAttrRows((prev) => prev.filter((_, i) => i !== idx))
                }
              >
                <Trash className="h-3.5 w-3.5 text-danger" aria-hidden="true" />
              </Button>
            )}
          </div>
        ))}
      </div>

      {/* Live Review Table */}
      {previewRows.length > 0 && (
        <div className="space-y-2.5 rounded-md border border-border bg-surface p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-semibold text-foreground">
              Xem trước tổ hợp ({selectedValidRows.length}/{previewRows.length}{" "}
              biến thể được chọn)
            </div>
            <Button
              type="button"
              variant="cta"
              size="sm"
              disabled={selectedValidRows.length === 0 || isSubmitting}
              onClick={handleConfirm}
            >
              <MagicWand className="h-3.5 w-3.5" aria-hidden="true" />
              {isSubmitting
                ? "Đang lưu..."
                : submitLabel
                  ? `${submitLabel} (${selectedValidRows.length})`
                  : `Áp dụng ${selectedValidRows.length} biến thể`}
            </Button>
          </div>

          <div className="max-h-72 overflow-y-auto divide-y divide-border-subtle rounded border border-border-subtle">
            {previewRows.map((row) => (
              <div
                key={row.key}
                className="flex flex-wrap items-center gap-2 px-2.5 py-2"
              >
                <Checkbox
                  checked={row.selected}
                  disabled={row.isDuplicate}
                  onCheckedChange={(checked) =>
                    setOverrides((prev) => ({
                      ...prev,
                      [row.key]: {
                        ...prev[row.key],
                        selected: checked,
                      },
                    }))
                  }
                  aria-label={`Chọn biến thể ${row.skuCode}`}
                />
                <div className="min-w-[130px] flex-1 text-foreground">
                  {row.options
                    .map((o) => `${o.attributeName}: ${o.value}`)
                    .join(" · ")}
                </div>
                <Input
                  maxLength={64}
                  value={row.skuCode}
                  onChange={(e) =>
                    setOverrides((prev) => ({
                      ...prev,
                      [row.key]: {
                        ...prev[row.key],
                        skuCode: e.target.value,
                      },
                    }))
                  }
                  className="h-7 w-44 font-mono text-xs uppercase"
                />
                <Input
                  type="number"
                  min={0}
                  value={row.priceMinor}
                  onChange={(e) =>
                    setOverrides((prev) => ({
                      ...prev,
                      [row.key]: {
                        ...prev[row.key],
                        priceMinor: Number(e.target.value) || 0,
                      },
                    }))
                  }
                  className="h-7 w-28 font-mono text-xs"
                />
                <span className="w-20 text-right font-mono text-[11px] text-foreground-subtle tabular-nums">
                  {formatCurrency(row.priceMinor)}
                </span>
                {row.isDuplicate ? (
                  <Badge variant="warning">Trùng mã</Badge>
                ) : (
                  <Badge variant="success">Mới</Badge>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
