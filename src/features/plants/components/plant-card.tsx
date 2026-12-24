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
    <li className="flex flex-col rounded-2xl bg-white">
      <button
        type="button"
        onClick={() => onEdit(plant.plantId)}
        className="flex flex-1 cursor-pointer flex-col rounded-2xl p-4 pb-3 text-left"
      >
        <span className="flex flex-wrap items-start gap-3">
          <span className="flex-1 basis-28 wrap-anywhere">
            <span className="block text-lg font-semibold">
              {plant.plantName}
            </span>
            <span className="block text-stone-600">{plant.species}</span>
          </span>
          <KeyFigure
            kind="humidity"
            value={`${plant.idealHumidityLevel}%`}
            label="Target humidity"
          />
        </span>
        <span className="mt-2">
          {`${plantTypes[plant.plantType]} · ${formatArea(plant.surfaceAreaRequired)}`}
        </span>
        <span>{`Planted ${formatDate(plant.plantationDate)}`}</span>
      </button>
      <div className="px-4 pb-4">
        <PlantActions plant={plant} onEdit={onEdit} onDelete={onDelete} />
      </div>
    </li>
  );
}
