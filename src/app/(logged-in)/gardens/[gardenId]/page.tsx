import type { Metadata } from "next";
import { Suspense } from "react";
import { GardenScreen } from "@/app/(logged-in)/gardens/[gardenId]/_components/garden-screen";
import { TextLink } from "@/components/text-link";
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
          <GardenScreen gardenId={Number(gardenId)} />
        ))}
      </Suspense>
    </main>
  );
}
