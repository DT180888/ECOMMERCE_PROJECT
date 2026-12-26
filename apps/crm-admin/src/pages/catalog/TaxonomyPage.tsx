import { useSearchParams } from "react-router-dom";
import {
  AttributesSection,
  BrandsSection,
  CategoriesSection,
  CollectionsSection,
} from "@/features/catalog";
import { PageHeader } from "@/components/ui/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type TaxonomyTab = "categories" | "brands" | "attributes" | "collections";

export function TaxonomyPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get("tab");
  const activeTab: TaxonomyTab =
    rawTab === "brands" ||
    rawTab === "attributes" ||
    rawTab === "collections"
      ? rawTab
      : "categories";

  const handleTabChange = (nextTab: string) => {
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
        title="Danh mục, Thương hiệu, Bộ sưu tập & Thuộc tính"
        description="Quản lý cây danh mục sản phẩm, thương hiệu, bộ sưu tập và bộ thuộc tính biến thể."
      />

      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList>
          <TabsTrigger value="categories">Danh mục (Cây)</TabsTrigger>
          <TabsTrigger value="brands">Thương hiệu</TabsTrigger>
          <TabsTrigger value="collections">Bộ sưu tập</TabsTrigger>
          <TabsTrigger value="attributes">Thuộc tính biến thể</TabsTrigger>
        </TabsList>

        <TabsContent value="categories">
          <CategoriesSection />
        </TabsContent>
        <TabsContent value="brands">
          <BrandsSection />
        </TabsContent>
        <TabsContent value="collections">
          <CollectionsSection />
        </TabsContent>
        <TabsContent value="attributes">
          <AttributesSection />
        </TabsContent>
      </Tabs>
    </div>
  );
}
