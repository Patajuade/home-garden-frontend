"use client";

import { useRouter } from "next/navigation";
import { useRef, useTransition } from "react";
import { QueryStatus } from "@/components/query-status";
import { useGarden } from "@/features/gardens/api/get-gardens";
import { DeleteGarden } from "@/features/gardens/components/delete-garden";
import { EditGarden } from "@/features/gardens/components/edit-garden";
import { GardenDetails } from "@/features/gardens/components/garden-details";
import { GardenDetailsSkeleton } from "@/features/gardens/components/garden-details-skeleton";
import { GardenNotFound } from "@/features/gardens/components/garden-not-found";
import { usePlants } from "@/features/plants/api/get-plants";
import { AddPlant } from "@/features/plants/components/add-plant";
import { PlantList } from "@/features/plants/components/plant-list";
import { PlantListSkeleton } from "@/features/plants/components/plant-list-skeleton";
import { formatAreaUse } from "@/features/plants/rules/area";
import { paths } from "@/lib/paths";

export function GardenScreen({ gardenId }: { gardenId: number }) {
  const router = useRouter();
  const [isLeaving, startLeaving] = useTransition();
  const plantsTitle = useRef<HTMLHeadingElement>(null);
  const garden = useGarden(gardenId);
  const plants = usePlants(gardenId);
  const name = garden.data?.gardenName ?? "Garden";

  function leave() {
    startLeaving(() => router.replace(paths.gardens));
  }

  return (
    <>
      <title>{`${name} - Home Garden`}</title>
      <QueryStatus
        query={garden}
        name="this garden"
        skeleton={<GardenDetailsSkeleton />}
      />
      {garden.data === null && !isLeaving && <GardenNotFound />}
      {garden.data && (
        <>
          <div className="gap-6 lg:flex lg:items-end lg:justify-between">
            <GardenDetails garden={garden.data} />
            <div className="mt-4 flex min-h-11 shrink-0 flex-wrap gap-3">
              {plants.data && (
                <>
                  <EditGarden garden={garden.data} plants={plants.data} />
                  <DeleteGarden
                    garden={garden.data}
                    plants={plants.data}
                    onDeleted={leave}
                  />
                </>
              )}
            </div>
          </div>
          <div className="mt-8 mb-3 flex min-h-13 flex-wrap items-start justify-between gap-3">
            <div>
              <h2
                ref={plantsTitle}
                tabIndex={-1}
                className="text-xl font-semibold"
              >
                Plants
              </h2>
              {plants.data && (
                <p className="text-stone-600">
                  {formatAreaUse(garden.data.totalSurfaceArea, plants.data)}
                </p>
              )}
            </div>
            {plants.data && (
              <AddPlant garden={garden.data} plants={plants.data} />
            )}
          </div>
          <QueryStatus
            query={plants}
            name="the plants"
            skeleton={<PlantListSkeleton />}
          />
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
