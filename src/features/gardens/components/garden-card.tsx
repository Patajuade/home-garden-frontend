import Link from "next/link";
import { KeyFigure } from "@/components/key-figure";
import { formatCoordinates } from "@/features/gardens/rules/garden";
import { formatArea } from "@/lib/area";
import { paths } from "@/lib/paths";
import type { Garden } from "@/types/api";

export function GardenCard({ garden }: { garden: Garden }) {
  const coordinates = formatCoordinates(garden);

  return (
    <li>
      <Link
        href={paths.garden(garden.gardenId)}
        prefetch
        className="flex h-full flex-wrap items-start gap-3 rounded-2xl bg-white p-4"
      >
        <div className="flex-1 basis-28 wrap-anywhere text-stone-600">
          <div className="line-clamp-2 text-lg font-semibold text-green-900 underline underline-offset-4">
            {garden.gardenName}
          </div>
          {garden.locationDescription && (
            <div className="line-clamp-2">{garden.locationDescription}</div>
          )}
          {coordinates && <div>{coordinates}</div>}
        </div>
        <KeyFigure
          kind="area"
          value={formatArea(garden.totalSurfaceArea)}
          label="Total area"
        />
      </Link>
    </li>
  );
}
