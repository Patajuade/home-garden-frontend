import { useRef, useState } from "react";
import { DeleteDialog } from "@/components/delete-dialog";
import { useDeletePlant } from "@/features/plants/api/delete-plant";
import { PlantCard } from "@/features/plants/components/plant-card";
import { PlantTable } from "@/features/plants/components/plant-table";
import type { Plant } from "@/types/api";

type PlantListProps = {
  gardenId: number;
  plants: Plant[];
  onDeleted: () => void;
};

export function PlantList({ gardenId, plants, onDeleted }: PlantListProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [plantToDelete, setPlantToDelete] = useState<Plant>();
  const deletion = useDeletePlant(gardenId);

  function askToDelete(plant: Plant) {
    deletion.reset();
    setPlantToDelete(plant);
    dialog.current?.showModal();
  }

  function deletePlant() {
    if (!plantToDelete) return;
    deletion.mutate(plantToDelete.plantId, {
      onSuccess: () => {
        dialog.current?.close();
        onDeleted();
      },
    });
  }

  return (
    <>
      {plants.length === 0 && (
        <p className="rounded-2xl bg-white p-4">No plants yet.</p>
      )}
      {plants.length !== 0 && (
        <>
          <ul className="grid auto-rows-fr gap-3 md:grid-cols-2 lg:hidden">
            {plants.map((plant) => (
              <PlantCard
                key={plant.plantId}
                plant={plant}
                onDelete={askToDelete}
              />
            ))}
          </ul>
          <div className="hidden rounded-2xl bg-white lg:block">
            <PlantTable plants={plants} onDelete={askToDelete} />
          </div>
        </>
      )}
      <DeleteDialog
        ref={dialog}
        name={plantToDelete?.plantName ?? ""}
        warning="This can't be undone."
        errorMessage="We couldn't delete this plant. Please try again."
        deletion={deletion}
        onConfirm={deletePlant}
      />
    </>
  );
}
