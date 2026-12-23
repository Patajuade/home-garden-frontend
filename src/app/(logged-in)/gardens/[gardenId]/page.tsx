import type { Metadata } from "next";
import { Suspense } from "react";
import { TextLink } from "@/components/text-link";
import { GardenDetails } from "@/features/gardens/components/garden-details";
import { paths } from "@/lib/paths";

export const metadata: Metadata = { title: "Garden - Home Garden" };

export default function GardenPage({
  params,
}: PageProps<"/gardens/[gardenId]">) {
  return (
    <main className="mx-auto max-w-5xl px-4 py-6 lg:py-10">
      <p className="mb-4">
        <TextLink href={paths.gardens}>Back to my gardens</TextLink>
      </p>
      <Suspense>
        {params.then(({ gardenId }) => (
          <GardenDetails gardenId={gardenId} />
        ))}
      </Suspense>
    </main>
  );
}
