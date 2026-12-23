import type { Metadata } from "next";
import { ButtonLink } from "@/components/button";
import { GardenList } from "@/features/gardens/components/garden-list";
import { paths } from "@/lib/paths";

export const metadata: Metadata = { title: "My gardens - Home Garden" };

export default function MyGardensPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-6 lg:py-10">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">My gardens</h1>
        <ButtonLink href={paths.addGarden}>Add a garden</ButtonLink>
      </div>
      <GardenList />
    </main>
  );
}
