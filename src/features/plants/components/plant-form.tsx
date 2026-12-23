import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Dialog } from "@/components/dialog";
import { Field } from "@/components/field";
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
  onSaved: () => void;
  onClose: () => void;
};

export function PlantForm({
  garden,
  plants,
  plant,
  onSaved,
  onClose,
}: PlantFormProps) {
  const { gardenId, totalSurfaceArea } = garden;
  const areaLeft = getAreaLeft(totalSurfaceArea, plants, plant?.plantId);
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(createPlantSchema(areaLeft)),
    defaultValues: plant && getTypedPlant(plant),
  });
  const { errors } = formState;
  const save = useSavePlant(gardenId, plant?.plantId);
  const title = plant ? "Edit plant" : "Add a plant";
  const isRefused =
    save.error instanceof RequestError && save.error.status === 400;
  const errorMessage = isRefused
    ? "The service refused this plant. Try a slightly smaller area."
    : "We couldn't save this plant. Please try again.";

  function onSubmit(values: Omit<CreatePlant, "gardenId">) {
    save.mutate({ ...values, gardenId }, { onSuccess: onSaved });
  }

  return (
    <Dialog
      title={title}
      kind="save"
      mutation={save}
      errorMessage={errorMessage}
      onSubmit={handleSubmit(onSubmit)}
      onClose={onClose}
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
    </Dialog>
  );
}
