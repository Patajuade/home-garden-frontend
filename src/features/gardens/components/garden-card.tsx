import { KeyFigure } from "@/components/key-figure";
import type { Garden } from "@/types/api";

export function GardenCard({ garden }: { garden: Garden }) {
  const { gardenName, totalSurfaceArea, locationDescription } = garden;
  const { latitude, longitude } = garden;
  const hasCoordinates = latitude !== null && longitude !== null;

  return (
    <li className="flex items-start justify-between gap-3 rounded-2xl bg-white p-4">
      <div className="min-w-0 wrap-anywhere">
        <h2 className="text-lg font-semibold">{gardenName}</h2>
        {locationDescription && (
          <p className="text-stone-600">{locationDescription}</p>
        )}
        {hasCoordinates && (
          <p className="text-stone-600">{`${latitude}, ${longitude}`}</p>
        )}
      </div>
      <KeyFigure value={`${totalSurfaceArea}\u00a0m²`} label="Total area" />
    </li>
  );
}
