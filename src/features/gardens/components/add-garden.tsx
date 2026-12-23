"use client";

import { useRouter } from "next/navigation";
import { useRef } from "react";
import { Button } from "@/components/button";
import { Dialog } from "@/components/dialog";
import { GardenForm } from "@/features/gardens/components/garden-form";
import { paths } from "@/lib/paths";

export function AddGarden() {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <Button type="button" onClick={() => dialog.current?.showModal()}>
        Add a garden
      </Button>
      <Dialog ref={dialog} title="Add a garden">
        <GardenForm
          onSaved={({ gardenId }) => router.push(paths.garden(gardenId))}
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
