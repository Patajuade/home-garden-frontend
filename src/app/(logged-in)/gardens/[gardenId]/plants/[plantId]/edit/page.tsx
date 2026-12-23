import type { Metadata } from "next";
import { Suspense } from "react";
import { EditPlantScreen } from "@/app/(logged-in)/gardens/[gardenId]/plants/[plantId]/edit/_components/edit-plant-screen";

export const metadata: Metadata = { title: "Edit plant - Home Garden" };

export default function EditPlantPage({
  params,
}: PageProps<"/gardens/[gardenId]/plants/[plantId]/edit">) {
  return (
    <main className="mx-auto max-w-xl px-4 py-6 lg:py-10">
      <Suspense>
        {params.then(({ gardenId, plantId }) => (
          <EditPlantScreen
            gardenId={Number(gardenId)}
            plantId={Number(plantId)}
          />
        ))}
      </Suspense>
    </main>
  );
}
