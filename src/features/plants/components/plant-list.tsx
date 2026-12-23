import { useState } from "react";
import { flushSync } from "react-dom";
import { DeleteDialog } from "@/components/delete-dialog";
import { Dialog } from "@/components/dialog";
import { useDeletePlant } from "@/features/plants/api/delete-plant";
import { PlantCard } from "@/features/plants/components/plant-card";
import { PlantForm } from "@/features/plants/components/plant-form";
import { PlantTable } from "@/features/plants/components/plant-table";
import type { Garden, Plant } from "@/types/api";

type PlantListProps = {
  garden: Garden;
  plants: Plant[];
  onDeleted: () => void;
};

export function PlantList({ garden, plants, onDeleted }: PlantListProps) {
  const [plantToEdit, setPlantToEdit] = useState<Plant>();
  const [plantToDelete, setPlantToDelete] = useState<Plant>();
  const deletion = useDeletePlant(garden.gardenId);

  function closeForm() {
    setPlantToEdit(undefined);
  }

  function closeDeletion() {
    setPlantToDelete(undefined);
  }

  function askToDelete(plant: Plant) {
    deletion.reset();
    setPlantToDelete(plant);
  }

  function deletePlant({ plantId }: Plant) {
    deletion.mutate(plantId, {
      onSuccess: () => {
        flushSync(closeDeletion);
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
                onEdit={setPlantToEdit}
                onDelete={askToDelete}
              />
            ))}
          </ul>
          <div className="hidden rounded-2xl bg-white lg:block">
            <PlantTable
              plants={plants}
              onEdit={setPlantToEdit}
              onDelete={askToDelete}
            />
          </div>
        </>
      )}
      {plantToEdit && (
        <Dialog title="Edit plant" onClose={closeForm}>
          <PlantForm
            garden={garden}
            plants={plants}
            plant={plantToEdit}
            onSaved={closeForm}
            onCancel={closeForm}
          />
        </Dialog>
      )}
      {plantToDelete && (
        <DeleteDialog
          name={plantToDelete.plantName}
          warning="This can't be undone."
          errorMessage="We couldn't delete this plant. Please try again."
          deletion={deletion}
          onConfirm={() => deletePlant(plantToDelete)}
          onClose={closeDeletion}
        />
      )}
    </>
  );
}
