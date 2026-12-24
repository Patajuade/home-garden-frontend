import { useState } from "react";
import { flushSync } from "react-dom";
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
  const [idToEdit, setIdToEdit] = useState<number>();
  const [idToDelete, setIdToDelete] = useState<number>();
  const deletion = useDeletePlant(garden.gardenId);
  const plantToEdit = plants.find(({ plantId }) => plantId === idToEdit);
  const plantToDelete = plants.find(({ plantId }) => plantId === idToDelete);

  function closeDeletion() {
    setIdToDelete(undefined);
  }

  function askToDelete(plantId: number) {
    deletion.reset();
    setIdToDelete(plantId);
  }

  function deletePlant(plantId: number) {
    deletion.mutate(plantId, {
      onSuccess: () => {
        // A window moves the focus when it closes, so close it first.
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
          <ul
            role="list"
            className="grid auto-rows-fr gap-3 md:grid-cols-2 lg:hidden"
          >
            {plants.map((plant) => (
              <PlantCard
                key={plant.plantId}
                plant={plant}
                onEdit={setIdToEdit}
                onDelete={askToDelete}
              />
            ))}
          </ul>
          <div className="hidden rounded-2xl bg-white lg:block">
            <PlantTable
              plants={plants}
              onEdit={setIdToEdit}
              onDelete={askToDelete}
            />
          </div>
        </>
      )}
      {plantToEdit && (
        <PlantForm
          garden={garden}
          plants={plants}
          plant={plantToEdit}
          onClose={() => setIdToEdit(undefined)}
        />
      )}
      {plantToDelete && (
        <Dialog
          title={`Delete “${plantToDelete.plantName}”?`}
          kind="delete"
          mutation={deletion}
          errorMessage="We couldn't delete this plant. Please try again."
          onSubmit={() => deletePlant(plantToDelete.plantId)}
          onClose={closeDeletion}
        >
          <p>This can&apos;t be undone.</p>
        </Dialog>
      )}
    </>
  );
}
