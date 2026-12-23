import type { Metadata } from "next";
import { Suspense } from "react";
import { AddPlantScreen } from "@/app/(logged-in)/gardens/[gardenId]/plants/new/_components/add-plant-screen";

export const metadata: Metadata = { title: "Add a plant - Home Garden" };

export default function AddPlantPage({
  params,
}: PageProps<"/gardens/[gardenId]/plants/new">) {
  return (
    <main className="mx-auto max-w-xl px-4 py-6 lg:py-10">
      <Suspense>
        {params.then(({ gardenId }) => (
          <AddPlantScreen gardenId={Number(gardenId)} />
        ))}
      </Suspense>
    </main>
  );
}
