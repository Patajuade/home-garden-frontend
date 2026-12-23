import type { Metadata } from "next";

export const metadata: Metadata = { title: "My gardens - Home Garden" };

export default function MyGardensPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-6 lg:py-10">
      <h1 className="mb-4 text-3xl font-semibold">My gardens</h1>
      <p className="rounded-2xl bg-white p-4">No gardens yet.</p>
    </main>
  );
}
