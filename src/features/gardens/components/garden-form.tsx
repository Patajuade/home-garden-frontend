"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useLayoutEffect } from "react";
import { useForm } from "react-hook-form";
import { Button, ButtonLink } from "@/components/button";
import { Field, TextAreaField } from "@/components/field";
import { Message } from "@/components/message";
import { useAddGarden } from "@/features/gardens/api/add-garden";
import { gardenSchema } from "@/features/gardens/rules/garden";
import { paths } from "@/lib/paths";
import type { CreateGarden } from "@/types/api";

export function GardenForm() {
  const router = useRouter();
  const { register, handleSubmit, reset, formState } = useForm({
    resolver: zodResolver(gardenSchema),
  });
  const { errors } = formState;
  const save = useAddGarden();
  const { reset: resetSave } = save;
  const isBusy = save.isPending || save.isSuccess;
  const buttonLabel = isBusy ? "Saving…" : "Save";

  const optional = (
    <span className="font-normal text-stone-600">(optional)</span>
  );

  useLayoutEffect(
    () => () => {
      reset();
      resetSave();
    },
    [reset, resetSave],
  );

  function onSubmit(garden: CreateGarden) {
    save.mutate(garden, {
      onSuccess: ({ gardenId }) => router.push(paths.garden(gardenId)),
    });
  }

  return (
    <form
      method="post"
      noValidate
      autoComplete="off"
      onSubmit={handleSubmit(onSubmit)}
      className="grid gap-4 rounded-2xl bg-white p-4 lg:p-6"
    >
      <Field
        label="Name"
        placeholder="Back garden"
        error={errors.gardenName?.message}
        {...register("gardenName")}
      />
      <Field
        label="Total area (m²)"
        placeholder="12.5"
        inputMode="decimal"
        error={errors.totalSurfaceArea?.message}
        {...register("totalSurfaceArea")}
      />
      <fieldset className="grid gap-4">
        <legend className="mb-3 text-lg font-semibold">
          Location {optional}
        </legend>
        <TextAreaField
          label="Description"
          placeholder="Behind the house"
          rows={3}
          error={errors.locationDescription?.message}
          {...register("locationDescription")}
        />
        <div className="grid items-start gap-4 sm:grid-cols-2">
          <Field
            label="Latitude"
            placeholder="51.4779"
            error={errors.latitude?.message}
            {...register("latitude", { deps: "longitude" })}
          />
          <Field
            label="Longitude"
            placeholder="-0.0015"
            error={errors.longitude?.message}
            {...register("longitude", { deps: "latitude" })}
          />
        </div>
      </fieldset>
      {save.isError && (
        <Message kind="failure">
          We couldn&apos;t save this garden. Please try again.
        </Message>
      )}
      <div className="flex gap-3">
        <Button type="submit" busy={isBusy}>
          {buttonLabel}
        </Button>
        <ButtonLink kind="secondary" href={paths.gardens}>
          Cancel
        </ButtonLink>
      </div>
    </form>
  );
}
