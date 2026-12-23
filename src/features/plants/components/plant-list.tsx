import { PlantCard } from "@/features/plants/components/plant-card";
import { PlantTable } from "@/features/plants/components/plant-table";
import type { Plant } from "@/types/api";

export function PlantList({ plants }: { plants: Plant[] }) {
  return (
    <>
      {plants.length === 0 && (
        <p className="rounded-2xl bg-white p-4">No plants yet.</p>
      )}
      {plants.length !== 0 && (
        <>
          <ul className="grid auto-rows-fr gap-3 md:grid-cols-2 lg:hidden">
            {plants.map((plant) => (
              <PlantCard key={plant.plantId} plant={plant} />
            ))}
          </ul>
          <div className="hidden rounded-2xl bg-white lg:block">
            <PlantTable plants={plants} />
          </div>
        </>
      )}
    </>
  );
}
