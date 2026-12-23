import { useRef } from "react";
import { Button } from "@/components/button";
import { Dialog } from "@/components/dialog";
import { PlantForm } from "@/features/plants/components/plant-form";
import type { Garden, Plant } from "@/types/api";

type AddPlantProps = { garden: Garden; plants: Plant[] };

export function AddPlant({ garden, plants }: AddPlantProps) {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <Button type="button" onClick={() => dialog.current?.showModal()}>
        Add a plant
      </Button>
      <Dialog ref={dialog} title="Add a plant">
        <PlantForm
          garden={garden}
          plants={plants}
          onSaved={() => dialog.current?.close()}
          cancel={
            <Button
              type="button"
              kind="secondary"
              onClick={() => dialog.current?.close()}
            >
              Cancel
            </Button>
          }
        />
      </Dialog>
    </>
  );
}
