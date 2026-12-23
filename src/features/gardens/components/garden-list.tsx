"use client";

import { useGardens } from "@/features/gardens/api/get-gardens";
import { GardenCard } from "@/features/gardens/components/garden-card";
import { GardensStatus } from "@/features/gardens/components/gardens-status";

export function GardenList() {
  const { data: gardens, isError, refetch } = useGardens();

  if (!gardens) {
    return <GardensStatus isError={isError} onRetry={() => refetch()} />;
  }

  if (gardens.length === 0) {
    return <p className="rounded-2xl bg-white p-4">No gardens yet.</p>;
  }

  return (
    <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
      {gardens.map((garden) => (
        <GardenCard key={garden.gardenId} garden={garden} />
      ))}
    </ul>
  );
}
