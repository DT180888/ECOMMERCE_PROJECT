import { Skeleton } from "@/components/ui/skeleton";

export default function DiscoveryLoading() {
  return (
    <div className="store-container flex flex-col gap-12 py-6 pb-16 sm:py-8">
      <Skeleton className="h-[340px] w-full rounded-2xl" />
      <div className="grid grid-cols-3 gap-4 sm:grid-cols-6">
        {Array.from({ length: 6 }).map((_, idx) => (
          <Skeleton key={idx} className="aspect-square rounded-2xl" />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 xl:gap-x-5">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div key={idx} className="space-y-2.5">
            <Skeleton className="aspect-[4/4.2] rounded-2xl" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/3" />
          </div>
        ))}
      </div>
    </div>
  );
}
