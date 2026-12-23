"use client";

import { QueryStatus } from "@/components/query-status";
import { useGarden } from "@/features/gardens/api/get-gardens";
import { GardenNotFound } from "@/features/gardens/components/garden-not-found";
import { usePlant, usePlants } from "@/features/plants/api/get-plants";
import { PlantForm } from "@/features/plants/components/plant-form";
import { PlantNotFound } from "@/features/plants/components/plant-not-found";

type EditPlantScreenProps = { gardenId: number; plantId: number };

export function EditPlantScreen({ gardenId, plantId }: EditPlantScreenProps) {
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
            <PlantForm
              garden={garden.data}
              plants={plants.data}
              plant={plant.data}
            />
          )}
        </>
      )}
    </>
  );
}
