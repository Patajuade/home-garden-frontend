import { useState } from "react";
import { Button } from "@/components/button";
import { GardenForm } from "@/features/gardens/components/garden-form";
import type { Garden, Plant } from "@/types/api";

type EditGardenProps = { garden: Garden; plants: Plant[] };

export function EditGarden({ garden, plants }: EditGardenProps) {
  const [isOpen, setIsOpen] = useState(false);

  function close() {
    setIsOpen(false);
  }

  return (
    <>
      <Button type="button" kind="secondary" onClick={() => setIsOpen(true)}>
        Edit garden
      </Button>
      {isOpen && (
        <GardenForm
          garden={garden}
          plants={plants}
          onSaved={close}
          onClose={close}
        />
      )}
    </>
  );
}
