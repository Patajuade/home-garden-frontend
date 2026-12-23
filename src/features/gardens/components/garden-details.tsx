"use client";

import { useGardens } from "@/features/gardens/api/get-gardens";
import { GardensStatus } from "@/features/gardens/components/gardens-status";
import { formatCoordinates } from "@/features/gardens/rules/format";
import { formatArea } from "@/lib/area";

export function GardenDetails({ gardenId }: { gardenId: string }) {
  const { data: gardens, isError, refetch } = useGardens();
  const garden = gardens?.find((one) => String(one.gardenId) === gardenId);

  if (!gardens) {
    return <GardensStatus isError={isError} onRetry={() => refetch()} />;
  }

  if (!garden) {
    return (
      <>
        <h1 className="mb-4 text-3xl font-semibold">
          We can&apos;t find this garden
        </h1>
        <p>It may have been deleted, or it belongs to another account.</p>
      </>
    );
  }

  const coordinates = formatCoordinates(garden);

  return (
    <div className="wrap-anywhere">
      <h1 className="text-3xl font-semibold">{garden.gardenName}</h1>
      <p className="mt-1 text-stone-600">
        {formatArea(garden.totalSurfaceArea)}
      </p>
      {garden.locationDescription && (
        <p className="mt-1 whitespace-pre-line text-stone-600">
          {garden.locationDescription}
        </p>
      )}
      {coordinates && <p className="mt-1 text-stone-600">{coordinates}</p>}
    </div>
  );
}
