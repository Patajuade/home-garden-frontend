"use client";

import { QueryStatus } from "@/components/query-status";
import { useGardens } from "@/features/gardens/api/get-gardens";
import { GardenList } from "@/features/gardens/components/garden-list";
import { GardenListSkeleton } from "@/features/gardens/components/garden-list-skeleton";

export function GardensScreen() {
  const gardens = useGardens();

  return (
    <>
      <QueryStatus
        query={gardens}
        name="your gardens"
        skeleton={<GardenListSkeleton />}
      />
      {gardens.data && <GardenList gardens={gardens.data} />}
    </>
  );
}
