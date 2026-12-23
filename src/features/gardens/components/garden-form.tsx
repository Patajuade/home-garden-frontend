import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/button";
import { Field, TextAreaField } from "@/components/field";
import { Message } from "@/components/message";
import { useSaveGarden } from "@/features/gardens/api/save-garden";
import {
  createGardenSchema,
  getTypedGarden,
} from "@/features/gardens/rules/garden";
import type { CreateGarden, Garden, Plant } from "@/types/api";

type GardenFormProps = {
  garden?: Garden;
  plants?: Plant[];
  onSaved: (garden: Garden) => void;
  onCancel: () => void;
};

export function GardenForm({
  garden,
  plants = [],
  onSaved,
  onCancel,
}: GardenFormProps) {
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(createGardenSchema(plants)),
    defaultValues: garden && getTypedGarden(garden),
  });
  const { errors } = formState;
  const save = useSaveGarden(garden?.gardenId);
  const isBusy = save.isPending || save.isSuccess;
  const buttonLabel = isBusy ? "Saving…" : "Save";

  const optional = (
    <span className="font-normal text-stone-600">(optional)</span>
  );

  function onSubmit(values: CreateGarden) {
    save.mutate(values, { onSuccess: onSaved });
  }

  return (
    <form
      method="post"
      noValidate
      autoComplete="off"
      onSubmit={handleSubmit(onSubmit)}
      className="grid gap-4"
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
        <Button type="button" kind="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
