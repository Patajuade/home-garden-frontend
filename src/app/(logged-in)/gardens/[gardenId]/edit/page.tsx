import type { Metadata } from "next";
import { Suspense } from "react";
import { EditGardenScreen } from "@/app/(logged-in)/gardens/[gardenId]/edit/_components/edit-garden-screen";

export const metadata: Metadata = { title: "Edit garden - Home Garden" };

export default function EditGardenPage({
  params,
}: PageProps<"/gardens/[gardenId]/edit">) {
  return (
    <main className="mx-auto max-w-xl px-4 py-6 lg:py-10">
      <Suspense>
        {params.then(({ gardenId }) => (
          <EditGardenScreen gardenId={Number(gardenId)} />
        ))}
      </Suspense>
    </main>
  );
}
