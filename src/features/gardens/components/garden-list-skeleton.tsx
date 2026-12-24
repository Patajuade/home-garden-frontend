import { Skeleton } from "@/components/skeleton";

const cards = [1, 2, 3];

export function GardenListSkeleton() {
  return (
    <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
      {cards.map((card) => (
        <div key={card} className="flex gap-3 rounded-2xl bg-white p-4">
          <div className="flex-1">
            <Skeleton className="mb-2 h-6 w-1/2" />
            <Skeleton className="h-5 w-3/4" />
          </div>
          <Skeleton className="h-15.5 w-22" />
        </div>
      ))}
    </div>
  );
}
