"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useLayoutEffect } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/button";
import { Field } from "@/components/field";
import { Message } from "@/components/message";
import { TextLink } from "@/components/text-link";
import { createAccount } from "@/features/auth/api/create-account";
import { logIn } from "@/features/auth/api/log-in";
import {
  registerSchema,
  type RegisterValues,
} from "@/features/auth/rules/account";
import { paths } from "@/lib/paths";
import { RequestError } from "@/lib/send";

export function RegisterForm() {
  const router = useRouter();
  const { register, handleSubmit, setError, reset, formState } = useForm({
    resolver: zodResolver(registerSchema),
  });
  const { errors, isSubmitting, isSubmitSuccessful } = formState;
  const isBusy = isSubmitting || isSubmitSuccessful;

  const takenMessage = (
    <>
      This email address already has an account.
      <br />
      <TextLink href={paths.login}>Log in</TextLink>
    </>
  );
  const isTaken = errors.emailAddress?.type === "taken";
  const emailError = isTaken ? takenMessage : errors.emailAddress?.message;

  useLayoutEffect(() => () => reset(), [reset]);

  async function onSubmit(values: RegisterValues) {
    const { firstName, lastName, emailAddress, password } = values;
    try {
      await createAccount({ firstName, lastName, emailAddress, password });
    } catch (error) {
      if (error instanceof RequestError && error.status === 409) {
        setError("emailAddress", { type: "taken" }, { shouldFocus: true });
      } else {
        setError("root", {
          message: "We couldn't create your account. Please try again.",
        });
      }
      return;
    }

    try {
      await logIn({ emailAddress, password });
      window.location.replace(paths.gardens);
    } catch {
      router.replace(paths.loginAfterRegister);
    }
  }

  return (
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="grid grid-cols-1 gap-4 rounded-2xl bg-white p-4 lg:p-6"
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
        label="Email address"
        type="email"
        autoComplete="username"
        error={emailError}
        {...register("emailAddress")}
      />
      <Field
        label="Password"
        hint="At least 15 characters. Three or four words work well."
        type="password"
        autoComplete="new-password"
        error={errors.password?.message}
        {...register("password", { deps: "confirmPassword" })}
      />
      <Field
        label="Confirm password"
        type="password"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register("confirmPassword")}
      />
      <Message kind="failure">{errors.root?.message}</Message>
      <Button type="submit" busy={isBusy} busyLabel="Creating your account…">
        Create account
      </Button>
    </form>
  );
}
