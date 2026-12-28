import { Skeleton } from "@/components/ui/skeleton";

export default function ProductDetailLoading() {
  return (
    <div className="store-container flex flex-col gap-8 py-6 pb-16">
      <Skeleton className="h-4 w-56" />
      <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-4 lg:col-span-7">
          <Skeleton className="aspect-[4/3.8] w-full rounded-2xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
        </div>
        <Skeleton className="h-[460px] w-full rounded-2xl lg:col-span-5" />
      </div>
    </div>
  );
}
