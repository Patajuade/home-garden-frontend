import { KeyFigure } from "@/components/key-figure";
import { formatDate, plantTypes } from "@/features/plants/rules/plant";
import { formatArea } from "@/lib/area";
import type { Plant } from "@/types/api";

export function PlantCard({ plant }: { plant: Plant }) {
  return (
    <li className="rounded-2xl bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 wrap-anywhere">
          <h3 className="text-lg font-semibold">{plant.plantName}</h3>
          <p className="text-stone-600">{plant.species}</p>
        </div>
        <KeyFigure
          kind="humidity"
          value={`${plant.idealHumidityLevel}%`}
          label="Target humidity"
        />
      </div>
      <p className="mt-2">
        {plantTypes[plant.plantType]} · {formatArea(plant.surfaceAreaRequired)}
      </p>
      <p>Planted {formatDate(plant.plantationDate)}</p>
    </li>
  );
}
