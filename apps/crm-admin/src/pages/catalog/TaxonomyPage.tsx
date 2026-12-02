import { useSearchParams } from "react-router-dom";
import { PageHeader } from "@/components/ui/page-header";
import {
  AttributesSection,
  BrandsSection,
  CategoriesSection,
} from "@/components/catalog/TaxonomyTabs";

export function TaxonomyPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get("tab");
  const activeTab: "categories" | "brands" | "attributes" =
    rawTab === "brands" || rawTab === "attributes" ? rawTab : "categories";

  const handleTabChange = (nextTab: "categories" | "brands" | "attributes") => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams();
        next.set("tab", nextTab);
        if (prev.has("inspect")) next.set("inspect", prev.get("inspect")!);
        if (prev.has("create")) next.set("create", prev.get("create")!);
        return next;
      },
      { replace: true },
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Danh mục, Thương hiệu & Thuộc tính"
        description="Quản lý cây danh mục sản phẩm, thương hiệu và bộ thuộc tính biến thể."
      />

      <div className="inline-flex rounded-lg border border-border bg-surface p-1">
        {[
          { id: "categories" as const, label: "Danh mục (Cây)" },
          { id: "brands" as const, label: "Thương hiệu" },
          { id: "attributes" as const, label: "Thuộc tính biến thể" },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => handleTabChange(item.id)}
            className={`cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
              activeTab === item.id
                ? "bg-primary-soft font-semibold text-primary-ink"
                : "text-foreground-muted hover:text-foreground"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {activeTab === "categories" && <CategoriesSection />}
      {activeTab === "brands" && <BrandsSection />}
      {activeTab === "attributes" && <AttributesSection />}
    </div>
  );
}
