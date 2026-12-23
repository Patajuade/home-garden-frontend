import { useState } from "react";
import { Button } from "@/components/button";
import { Dialog } from "@/components/dialog";
import { PlantForm } from "@/features/plants/components/plant-form";
import type { Garden, Plant } from "@/types/api";

type AddPlantProps = { garden: Garden; plants: Plant[] };

export function AddPlant({ garden, plants }: AddPlantProps) {
  const [isOpen, setIsOpen] = useState(false);

  function close() {
    setIsOpen(false);
  }

  return (
    <>
      <Button type="button" onClick={() => setIsOpen(true)}>
        Add a plant
      </Button>
      {isOpen && (
        <Dialog title="Add a plant" onClose={close}>
          <PlantForm
            garden={garden}
            plants={plants}
            onSaved={close}
            onCancel={close}
          />
        </Dialog>
      )}
    </>
  );
}
