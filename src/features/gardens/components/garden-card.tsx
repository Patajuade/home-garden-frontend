import Link from "next/link";
import { KeyFigure } from "@/components/key-figure";
import { formatCoordinates } from "@/features/gardens/rules/format";
import { formatArea } from "@/lib/area";
import { paths } from "@/lib/paths";
import type { Garden } from "@/types/api";

export function GardenCard({ garden }: { garden: Garden }) {
  const { gardenId, gardenName, totalSurfaceArea, locationDescription } =
    garden;
  const coordinates = formatCoordinates(garden);

  return (
    <li className="relative flex items-start justify-between gap-3 rounded-2xl bg-white p-4">
      <div className="min-w-0 wrap-anywhere">
        <h2 className="text-lg font-semibold">
          <Link
            href={paths.garden(gardenId)}
            prefetch
            className="line-clamp-2 text-green-900 underline underline-offset-4 after:absolute after:inset-0"
          >
            {gardenName}
          </Link>
        </h2>
        {locationDescription && (
          <p className="line-clamp-2 text-stone-600">{locationDescription}</p>
        )}
        {coordinates && <p className="text-stone-600">{coordinates}</p>}
      </div>
      <KeyFigure
        kind="area"
        value={formatArea(totalSurfaceArea)}
        label="Total area"
      />
    </li>
  );
}
