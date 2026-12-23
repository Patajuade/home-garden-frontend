import { Button } from "@/components/button";
import type { Plant } from "@/types/api";

type PlantActionsProps = {
  plant: Plant;
  onEdit: (plant: Plant) => void;
  onDelete: (plant: Plant) => void;
};

export function PlantActions({ plant, onEdit, onDelete }: PlantActionsProps) {
  return (
    <div className="flex gap-2">
      <Button
        type="button"
        kind="secondary"
        aria-label={`Edit ${plant.plantName}`}
        onClick={() => onEdit(plant)}
      >
        Edit
      </Button>
      <Button
        type="button"
        kind="danger"
        aria-label={`Delete ${plant.plantName}`}
        onClick={() => onDelete(plant)}
      >
        Delete
      </Button>
    </div>
  );
}
