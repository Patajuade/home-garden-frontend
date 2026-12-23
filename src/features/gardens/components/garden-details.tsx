import { formatCoordinates } from "@/features/gardens/rules/format";
import { formatArea } from "@/lib/area";
import type { Garden } from "@/types/api";

export function GardenDetails({ garden }: { garden: Garden }) {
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
