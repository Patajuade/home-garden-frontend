"use client";

import { useRouter } from "next/navigation";
import { ButtonLink } from "@/components/button";
import { QueryStatus } from "@/components/query-status";
import { useGarden } from "@/features/gardens/api/get-gardens";
import { GardenForm } from "@/features/gardens/components/garden-form";
import { GardenNotFound } from "@/features/gardens/components/garden-not-found";
import { usePlants } from "@/features/plants/api/get-plants";
import { paths } from "@/lib/paths";

export function EditGardenScreen({ gardenId }: { gardenId: number }) {
  const router = useRouter();
  const gardenPath = paths.garden(gardenId);
  const garden = useGarden(gardenId);
  const plants = usePlants(gardenId);

  return (
    <>
      <QueryStatus query={garden} name="this garden" />
      {garden.data === null && <GardenNotFound />}
      {garden.data && (
        <>
          <h1 className="mb-4 text-3xl font-semibold">Edit garden</h1>
          <QueryStatus query={plants} name="the plants" />
          {plants.data && (
            <div className="rounded-2xl bg-white p-4 lg:p-6">
              <GardenForm
                garden={garden.data}
                plants={plants.data}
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
