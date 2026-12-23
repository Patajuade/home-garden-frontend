import type { Metadata } from "next";
import { GardensScreen } from "@/app/(logged-in)/_components/gardens-screen";
import { AddGarden } from "@/features/gardens/components/add-garden";

export const metadata: Metadata = { title: "My gardens - Home Garden" };

export default function MyGardensPage() {
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">My gardens</h1>
        <AddGarden />
      </div>
      <GardensScreen />
    </>
  );
}
