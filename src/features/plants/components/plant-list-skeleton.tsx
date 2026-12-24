import { Skeleton } from "@/components/skeleton";

const plants = [1, 2, 3];

export function PlantListSkeleton() {
  return (
    <>
      <div className="grid gap-3 md:grid-cols-2 lg:hidden">
        {plants.map((plant) => (
          <div key={plant} className="rounded-2xl bg-white p-4">
            <div className="flex gap-3">
              <div className="flex-1">
                <Skeleton className="mb-2 h-6 w-1/2" />
                <Skeleton className="h-5 w-3/4" />
              </div>
              <Skeleton className="h-15.5 w-32" />
            </div>
            <Skeleton className="mt-3 h-10 w-1/2" />
            <Skeleton className="mt-4 h-11 w-36" />
          </div>
        ))}
      </div>
      <div className="hidden rounded-2xl bg-white pt-12 lg:block">
        {plants.map((plant) => (
          <div key={plant} className="border-t border-stone-300 px-4 py-6">
            <Skeleton className="h-5" />
          </div>
        ))}
      </div>
    </>
  );
}
