import type { Metadata } from "next";
import { Suspense } from "react";
import { GardenScreen } from "@/app/(logged-in)/gardens/[gardenId]/_components/garden-screen";
import { TextLink } from "@/components/text-link";
import { paths } from "@/lib/paths";

export const metadata: Metadata = { title: null };

export default function GardenPage({
  params,
}: PageProps<"/gardens/[gardenId]">) {
  return (
    <>
      <p className="mb-2">
        <TextLink href={paths.gardens}>Back to my gardens</TextLink>
      </p>
      <Suspense fallback={<title>Garden - Home Garden</title>}>
        {params.then(({ gardenId }) => (
          <GardenScreen gardenId={Number(gardenId)} />
        ))}
      </Suspense>
    </>
  );
}
