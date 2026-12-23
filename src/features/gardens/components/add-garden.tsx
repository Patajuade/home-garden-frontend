"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/button";
import { GardenForm } from "@/features/gardens/components/garden-form";
import { paths } from "@/lib/paths";

export function AddGarden() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button type="button" onClick={() => setIsOpen(true)}>
        Add a garden
      </Button>
      {isOpen && (
        <GardenForm
          onSaved={({ gardenId }) => router.push(paths.garden(gardenId))}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
