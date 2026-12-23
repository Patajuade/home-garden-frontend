"use client";

import { ButtonLink } from "@/components/button";
import { QueryStatus } from "@/components/query-status";
import { useGarden } from "@/features/gardens/api/get-gardens";
import { GardenDetails } from "@/features/gardens/components/garden-details";
import { GardenNotFound } from "@/features/gardens/components/garden-not-found";
import { usePlants } from "@/features/plants/api/get-plants";
import { PlantList } from "@/features/plants/components/plant-list";
import { paths } from "@/lib/paths";

export function GardenScreen({ gardenId }: { gardenId: number }) {
  const garden = useGarden(gardenId);
  const plants = usePlants(gardenId);

  return (
    <>
      <QueryStatus query={garden} name="this garden" />
      {garden.data === null && <GardenNotFound />}
      {garden.data && (
        <>
          <GardenDetails garden={garden.data} />
          <div className="mt-8 mb-3 flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">Plants</h2>
            <ButtonLink href={paths.addPlant(gardenId)}>Add a plant</ButtonLink>
          </div>
          <QueryStatus query={plants} name="the plants" />
          {plants.data && <PlantList plants={plants.data} />}
        </>
      )}
    </>
  );
}
