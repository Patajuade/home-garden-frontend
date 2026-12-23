"use client";

import { Button } from "@/components/button";
import { useGardens } from "@/features/gardens/api/get-gardens";
import { GardenCard } from "@/features/gardens/components/garden-card";

export function GardenList() {
  const { data: gardens, isError, refetch } = useGardens();

  if (gardens?.length === 0) {
    return <p className="rounded-2xl bg-white p-4">No gardens yet.</p>;
  }

  if (gardens) {
    return (
      <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {gardens.map((garden) => (
          <GardenCard key={garden.gardenId} garden={garden} />
        ))}
      </ul>
    );
  }

  if (isError) {
    return (
      <div role="alert" className="rounded-2xl bg-white p-4">
        <p className="mb-3">We couldn&apos;t load your gardens.</p>
        <Button type="button" kind="secondary" onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <p role="status" className="rounded-2xl bg-white p-4">
      Loading your gardens…
    </p>
  );
}
