import { AccordionItem } from "@/components/ui/accordion";
import type { ProductAttrItem } from "../types";

export interface ProductSpecsProps {
  description: string | null;
  attributes: ProductAttrItem[];
}

function formatAttrValue(attr: ProductAttrItem): string {
  if (attr.valueText) return attr.valueText;
  if (attr.valueNumber !== null && attr.valueNumber !== undefined) {
    return String(attr.valueNumber);
  }
  if (attr.valueBool !== null && attr.valueBool !== undefined) {
    return attr.valueBool ? "Có" : "Không";
  }
  return "—";
}

export function ProductSpecs({ description, attributes }: ProductSpecsProps) {
  return (
    <div className="border-t border-border">
      <AccordionItem title="Mô tả sản phẩm" defaultOpen>
        {description?.trim() ? (
          <p className="whitespace-pre-line leading-relaxed text-foreground-muted">
            {description}
          </p>
        ) : (
          <p className="text-foreground-subtle">
            Sản phẩm chính hãng tại Mart24, đảm bảo chất lượng và nguồn gốc xuất
            xứ rõ ràng.
          </p>
        )}
      </AccordionItem>

      {attributes.length > 0 && (
        <AccordionItem title="Thông số chi tiết">
          <dl className="divide-y divide-border-subtle">
            {attributes.map((attr) => (
              <div
                key={attr.attributeId}
                className="flex items-center justify-between gap-4 py-2 text-sm"
              >
                <dt className="text-foreground-subtle">{attr.attributeName}</dt>
                <dd className="font-medium text-foreground text-right">
                  {formatAttrValue(attr)}
                </dd>
              </div>
            ))}
          </dl>
        </AccordionItem>
      )}

      <AccordionItem title="Giao hàng & Đổi trả">
        <ul className="space-y-1.5 text-sm text-foreground-muted">
          <li>• Miễn phí vận chuyển cho đơn hàng từ 500.000đ.</li>
          <li>• Kiểm tra sản phẩm trước khi thanh toán khi nhận hàng.</li>
          <li>• Hỗ trợ đổi trả trong 14 ngày nếu sản phẩm còn nguyên tem nhãn, bao bì.</li>
        </ul>
      </AccordionItem>
    </div>
  );
}
