"use client";

import { useRouter } from "next/navigation";
import { ButtonLink } from "@/components/button";
import { QueryStatus } from "@/components/query-status";
import { useGarden } from "@/features/gardens/api/get-gardens";
import { GardenNotFound } from "@/features/gardens/components/garden-not-found";
import { usePlant, usePlants } from "@/features/plants/api/get-plants";
import { PlantForm } from "@/features/plants/components/plant-form";
import { PlantNotFound } from "@/features/plants/components/plant-not-found";
import { paths } from "@/lib/paths";

type EditPlantScreenProps = { gardenId: number; plantId: number };

export function EditPlantScreen({ gardenId, plantId }: EditPlantScreenProps) {
  const router = useRouter();
  const gardenPath = paths.garden(gardenId);
  const garden = useGarden(gardenId);
  const plants = usePlants(gardenId);
  const plant = usePlant(gardenId, plantId);

  return (
    <>
      <QueryStatus query={garden} name="this garden" />
      {garden.data === null && <GardenNotFound />}
      {garden.data && (
        <>
          <h1 className="mb-4 text-3xl font-semibold">Edit plant</h1>
          <QueryStatus query={plants} name="the plants" />
          {plant.data === null && <PlantNotFound />}
          {plants.data && plant.data && (
            <div className="rounded-2xl bg-white p-4 lg:p-6">
              <PlantForm
                garden={garden.data}
                plants={plants.data}
                plant={plant.data}
                onSaved={() => router.push(gardenPath)}
                cancel={
                  <ButtonLink kind="secondary" href={gardenPath}>
                    Cancel
                  </ButtonLink>
                }
              />
            </div>
          )}
        </>
      )}
    </>
  );
}
