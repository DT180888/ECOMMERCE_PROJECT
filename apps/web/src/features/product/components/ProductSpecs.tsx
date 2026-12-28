import type { ProductAttrItem } from "@/features/catalog/types";

function formatAttrValue(attr: ProductAttrItem): string {
  if (attr.valueText !== null && attr.valueText !== "") return attr.valueText;
  if (attr.valueNumber !== null) return String(attr.valueNumber);
  if (attr.valueBool !== null) return attr.valueBool ? "Có" : "Không";
  return "—";
}

export function ProductSpecs({
  attributes,
}: {
  attributes: ProductAttrItem[];
}) {
  if (attributes.length === 0) return null;

  return (
    <section className="border-t border-border pt-8">
      <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-fg">
        Thông số &amp; Quy cách
      </h2>
      <dl className="mt-5 grid gap-x-10 divide-y divide-border text-sm sm:grid-cols-2 sm:divide-y-0">
        {attributes.map((attr) => (
          <div
            key={attr.attributeId}
            className="flex items-baseline justify-between gap-4 border-b border-border py-3"
          >
            <dt className="text-fg-subtle">{attr.attributeName}</dt>
            <dd className="text-right font-semibold text-fg">
              {formatAttrValue(attr)}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
