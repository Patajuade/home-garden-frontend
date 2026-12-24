import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Dialog } from "@/components/dialog";
import { Field } from "@/components/field";
import { useSaveUser } from "@/features/auth/api/save-user";
import { getTypedUser, userSchema } from "@/features/auth/rules/account";
import { RequestError } from "@/lib/send";
import type { UpdateUser, User } from "@/types/api";

type UserFormProps = { user: User; onClose: () => void };

export function UserForm({ user, onClose }: UserFormProps) {
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(userSchema),
    defaultValues: getTypedUser(user),
  });
  const { errors } = formState;
  const save = useSaveUser(user.userId);
  const isTaken =
    save.error instanceof RequestError && save.error.status === 409;
  const errorMessage = isTaken
    ? "This email address already has an account."
    : "We couldn't save your account. Please try again.";

  function onSubmit(values: UpdateUser) {
    save.mutate(values, { onSuccess: onClose });
  }

  return (
    <Dialog
      title="Edit account"
      kind="save"
      mutation={save}
      errorMessage={errorMessage}
      onSubmit={handleSubmit(onSubmit)}
      onClose={onClose}
    >
      <Field
        label="First name (optional)"
        autoComplete="given-name"
        error={errors.firstName?.message}
        {...register("firstName")}
      />
      <Field
        label="Last name (optional)"
        autoComplete="family-name"
        error={errors.lastName?.message}
        {...register("lastName")}
      />
      <Field
        label="Age (optional)"
        inputMode="numeric"
        error={errors.age?.message}
        {...register("age")}
      />
      <Field
        label="Email address"
        type="email"
        autoComplete="email"
        error={errors.emailAddress?.message}
        {...register("emailAddress")}
      />
    </Dialog>
  );
}
