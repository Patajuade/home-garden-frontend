import type { Metadata } from "next";
import { GardenForm } from "@/features/gardens/components/garden-form";

export const metadata: Metadata = { title: "Add a garden - Home Garden" };

export default function AddGardenPage() {
  return (
    <main className="mx-auto max-w-xl px-4 py-6 lg:py-10">
      <h1 className="mb-4 text-3xl font-semibold">Add a garden</h1>
      <GardenForm />
    </main>
  );
}
