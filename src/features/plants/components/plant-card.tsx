import { KeyFigure } from "@/components/key-figure";
import { PlantActions } from "@/features/plants/components/plant-actions";
import { formatDate, plantTypes } from "@/features/plants/rules/plant";
import { formatArea } from "@/lib/area";
import type { Plant } from "@/types/api";

type PlantCardProps = {
  plant: Plant;
  onEdit: (plantId: number) => void;
  onDelete: (plantId: number) => void;
};

export function PlantCard({ plant, onEdit, onDelete }: PlantCardProps) {
  return (
    <li className="flex flex-col rounded-2xl bg-white p-4">
      <div className="flex flex-wrap items-start gap-3">
        <div className="flex-1 basis-28 wrap-anywhere">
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
      <p className="mb-3">Planted {formatDate(plant.plantationDate)}</p>
      <div className="mt-auto">
        <PlantActions plant={plant} onEdit={onEdit} onDelete={onDelete} />
      </div>
    </li>
  );
}
