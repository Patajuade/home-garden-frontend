import { useState } from "react";
import { Button } from "@/components/button";
import { Dialog } from "@/components/dialog";
import { useDeleteGarden } from "@/features/gardens/api/delete-garden";
import { getDeletionWarning } from "@/features/gardens/rules/garden";
import type { Garden, Plant } from "@/types/api";

type DeleteGardenProps = {
  garden: Garden;
  plants: Plant[];
  onDeleted: () => void;
};

export function DeleteGarden({ garden, plants, onDeleted }: DeleteGardenProps) {
  const [isOpen, setIsOpen] = useState(false);
  const deletion = useDeleteGarden();

  function open() {
    deletion.reset();
    setIsOpen(true);
  }

  return (
    <>
      <Button type="button" kind="danger" onClick={open}>
        Delete garden
      </Button>
      {isOpen && (
        <Dialog
          title={`Delete “${garden.gardenName}”?`}
          kind="delete"
          mutation={deletion}
          errorMessage="We couldn't delete this garden. Please try again."
          onSubmit={() =>
            deletion.mutate(garden.gardenId, { onSuccess: onDeleted })
          }
          onClose={() => setIsOpen(false)}
        >
          <p>{getDeletionWarning(plants.length)}</p>
        </Dialog>
      )}
    </>
  );
}
