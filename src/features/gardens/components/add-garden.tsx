"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/button";
import { Dialog } from "@/components/dialog";
import { GardenForm } from "@/features/gardens/components/garden-form";
import { paths } from "@/lib/paths";

export function AddGarden() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  function close() {
    setIsOpen(false);
  }

  return (
    <>
      <Button type="button" onClick={() => setIsOpen(true)}>
        Add a garden
      </Button>
      {isOpen && (
        <Dialog title="Add a garden" onClose={close}>
          <GardenForm
            onSaved={({ gardenId }) => router.push(paths.garden(gardenId))}
            onCancel={close}
          />
        </Dialog>
      )}
    </>
  );
}
