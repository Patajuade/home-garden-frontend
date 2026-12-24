import { Button } from "@/components/button";
import type { Plant } from "@/types/api";

type PlantActionsProps = {
  plant: Plant;
  onEdit: (plantId: number) => void;
  onDelete: (plantId: number) => void;
};

export function PlantActions({ plant, onEdit, onDelete }: PlantActionsProps) {
  return (
    <div className="flex flex-wrap gap-2 lg:flex-nowrap">
      <Button
        type="button"
        kind="secondary"
        aria-label={`Edit ${plant.plantName}`}
        onClick={() => onEdit(plant.plantId)}
      >
        Edit
      </Button>
      <Button
        type="button"
        kind="danger"
        aria-label={`Delete ${plant.plantName}`}
        onClick={() => onDelete(plant.plantId)}
      >
        Delete
      </Button>
    </div>
  );
}
