import { Button, ButtonLink } from "@/components/button";
import { paths } from "@/lib/paths";
import type { Plant } from "@/types/api";

type PlantActionsProps = { plant: Plant; onDelete: (plant: Plant) => void };

export function PlantActions({ plant, onDelete }: PlantActionsProps) {
  return (
    <div className="flex gap-2">
      <ButtonLink
        kind="secondary"
        href={paths.editPlant(plant.gardenId, plant.plantId)}
        aria-label={`Edit ${plant.plantName}`}
      >
        Edit
      </ButtonLink>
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
