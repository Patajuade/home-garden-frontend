"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLayoutEffect } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/button";
import { Field } from "@/components/field";
import { Message } from "@/components/message";
import { logIn } from "@/features/auth/api/log-in";
import { register as createAccount } from "@/features/auth/api/register";
import { registerSchema } from "@/features/auth/rules/account";
import { RequestError } from "@/lib/send";
import type { LoginRequest } from "@/types/api";

export function RegisterForm() {
  const router = useRouter();
  const { register, handleSubmit, setError, reset, formState } =
    useForm<LoginRequest>({ resolver: zodResolver(registerSchema) });
  const { errors, isSubmitting, isSubmitSuccessful } = formState;
  const isBusy = isSubmitting || isSubmitSuccessful;
  const buttonLabel = isBusy ? "Creating your account…" : "Create account";

  const logInLink = (
    <Link href="/login" className="underline underline-offset-4">
      Log in
    </Link>
  );
  const takenMessage = (
    <>This email address already has an account. {logInLink}</>
  );
  const isTaken = errors.emailAddress?.type === "taken";
  const emailError = isTaken ? takenMessage : errors.emailAddress?.message;

  useLayoutEffect(() => () => reset(), [reset]);

  async function onSubmit(values: LoginRequest) {
    try {
      await createAccount(values);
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
      await logIn(values);
      window.location.replace("/");
    } catch {
      router.push("/login?account=ready");
    }
  }

  return (
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="grid gap-4 rounded-2xl bg-white p-4 lg:p-6"
    >
      <Field
        label="Email address"
        type="email"
        autoComplete="username"
        error={emailError}
        {...register("emailAddress")}
      />
      <Field
        label="Password"
        hint="8 to 72 characters"
        type="password"
        autoComplete="new-password"
        error={errors.password?.message}
        {...register("password")}
      />
      {errors.root && <Message kind="failure">{errors.root.message}</Message>}
      <Button type="submit" busy={isBusy}>
        {buttonLabel}
      </Button>
    </form>
  );
}
