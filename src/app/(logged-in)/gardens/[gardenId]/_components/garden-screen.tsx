"use client";

import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/button";
import { DeleteDialog } from "@/components/delete-dialog";
import { QueryStatus } from "@/components/query-status";
import { useDeleteGarden } from "@/features/gardens/api/delete-garden";
import { useGarden } from "@/features/gardens/api/get-gardens";
import { EditGarden } from "@/features/gardens/components/edit-garden";
import { GardenDetails } from "@/features/gardens/components/garden-details";
import { GardenNotFound } from "@/features/gardens/components/garden-not-found";
import { getDeletionWarning } from "@/features/gardens/rules/deletion";
import { usePlants } from "@/features/plants/api/get-plants";
import { AddPlant } from "@/features/plants/components/add-plant";
import { PlantList } from "@/features/plants/components/plant-list";
import { paths } from "@/lib/paths";

export function GardenScreen({ gardenId }: { gardenId: number }) {
  const router = useRouter();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const plantsTitle = useRef<HTMLHeadingElement>(null);
  const garden = useGarden(gardenId);
  const plants = usePlants(gardenId);
  const deletion = useDeleteGarden();
  const { reset: resetDeletion } = deletion;
  const isLeaving = deletion.isPending || deletion.isSuccess;

  useLayoutEffect(() => () => resetDeletion(), [resetDeletion]);

  function askToDelete() {
    resetDeletion();
    setIsDeleteOpen(true);
  }

  function deleteGarden() {
    deletion.mutate(gardenId, { onSuccess: () => router.push(paths.gardens) });
  }

  return (
    <>
      <QueryStatus query={garden} name="this garden" />
      {garden.data === null && !isLeaving && <GardenNotFound />}
      {garden.data && (
        <>
          <div className="gap-6 lg:flex lg:items-end lg:justify-between">
            <GardenDetails garden={garden.data} />
            <div className="mt-4 flex min-h-11 shrink-0 gap-3">
              {plants.data && (
                <>
                  <EditGarden garden={garden.data} plants={plants.data} />
                  <Button type="button" kind="danger" onClick={askToDelete}>
                    Delete garden
                  </Button>
                  {isDeleteOpen && (
                    <DeleteDialog
                      name={garden.data.gardenName}
                      warning={getDeletionWarning(plants.data.length)}
                      errorMessage="We couldn't delete this garden. Please try again."
                      deletion={deletion}
                      onConfirm={deleteGarden}
                      onClose={() => setIsDeleteOpen(false)}
                    />
                  )}
                </>
              )}
            </div>
          </div>
          <div className="mt-8 mb-3 flex min-h-11 items-center justify-between gap-3">
            <h2
              ref={plantsTitle}
              tabIndex={-1}
              className="text-xl font-semibold"
            >
              Plants
            </h2>
            {plants.data && (
              <AddPlant garden={garden.data} plants={plants.data} />
            )}
          </div>
          <QueryStatus query={plants} name="the plants" />
          {plants.data && (
            <PlantList
              garden={garden.data}
              plants={plants.data}
              onDeleted={() => plantsTitle.current?.focus()}
            />
          )}
        </>
      )}
    </>
  );
}
