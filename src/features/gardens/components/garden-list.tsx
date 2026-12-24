import { GardenCard } from "@/features/gardens/components/garden-card";
import type { Garden } from "@/types/api";

export function GardenList({ gardens }: { gardens: Garden[] }) {
  return (
    <>
      {gardens.length === 0 && (
        <p className="rounded-2xl bg-white p-4">No gardens yet.</p>
      )}
      {gardens.length !== 0 && (
        <ul
          role="list"
          className="grid auto-rows-fr gap-3 md:grid-cols-2 lg:grid-cols-3"
        >
          {gardens.map((garden) => (
            <GardenCard key={garden.gardenId} garden={garden} />
          ))}
        </ul>
      )}
    </>
  );
}
