import { Skeleton } from "@/components/skeleton";

export function GardenDetailsSkeleton() {
  return (
    <>
      <Skeleton className="h-9 w-48" />
      <Skeleton className="mt-2 h-5 w-16" />
    </>
  );
}
