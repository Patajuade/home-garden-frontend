import { zodResolver } from "@hookform/resolvers/zod";
import { useLayoutEffect } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/button";
import { Field } from "@/components/field";
import { Message } from "@/components/message";
import { RadioGroup } from "@/components/radio-group";
import { useSavePlant } from "@/features/plants/api/save-plant";
import { getAreaLeft } from "@/features/plants/rules/area";
import {
  createPlantSchema,
  getTypedPlant,
  plantTypes,
} from "@/features/plants/rules/plant";
import { RequestError } from "@/lib/send";
import type { CreatePlant, Garden, Plant } from "@/types/api";

type PlantFormProps = {
  garden: Garden;
  plants: Plant[];
  plant?: Plant;
  onSaved: (plant: Plant) => void;
  cancel: React.ReactNode;
};

export function PlantForm({
  garden,
  plants,
  plant,
  onSaved,
  cancel,
}: PlantFormProps) {
  const { gardenId, totalSurfaceArea } = garden;
  const areaLeft = getAreaLeft(totalSurfaceArea, plants, plant?.plantId);
  const { register, handleSubmit, reset, formState } = useForm({
    resolver: zodResolver(createPlantSchema(areaLeft)),
    values: plant && getTypedPlant(plant),
    resetOptions: { keepDirtyValues: true },
  });
  const { errors } = formState;
  const save = useSavePlant(gardenId, plant?.plantId);
  const { reset: resetSave } = save;
  const isBusy = save.isPending || save.isSuccess;
  const buttonLabel = isBusy ? "Saving…" : "Save";
  const isRefused =
    save.error instanceof RequestError && save.error.status === 400;
  const failure = isRefused
    ? "The service refused this plant. Try a slightly smaller area."
    : "We couldn't save this plant. Please try again.";

  useLayoutEffect(
    () => () => {
      reset(undefined, { keepDirtyValues: false });
      resetSave();
    },
    [reset, resetSave],
  );

  function onSubmit(values: Omit<CreatePlant, "gardenId">) {
    save.mutate({ ...values, gardenId }, { onSuccess: onSaved });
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
        placeholder="Tomato"
        error={errors.plantName?.message}
        {...register("plantName")}
      />
      <Field
        label="Species"
        placeholder="Solanum lycopersicum"
        error={errors.species?.message}
        {...register("species")}
      />
      <RadioGroup
        legend="Type"
        options={plantTypes}
        error={errors.plantType?.message}
        {...register("plantType")}
      />
      <Field
        label="Plantation date"
        type="date"
        error={errors.plantationDate?.message}
        {...register("plantationDate")}
      />
      <div className="grid items-start gap-4 sm:grid-cols-2">
        <Field
          label="Area needed (m²)"
          placeholder="0.5"
          inputMode="decimal"
          error={errors.surfaceAreaRequired?.message}
          {...register("surfaceAreaRequired")}
        />
        <Field
          label="Target humidity (0 to 100%)"
          placeholder="60"
          inputMode="decimal"
          error={errors.idealHumidityLevel?.message}
          {...register("idealHumidityLevel")}
        />
      </div>
      {save.isError && <Message kind="failure">{failure}</Message>}
      <div className="flex gap-3">
        <Button type="submit" busy={isBusy}>
          {buttonLabel}
        </Button>
        {cancel}
      </div>
    </form>
  );
}
