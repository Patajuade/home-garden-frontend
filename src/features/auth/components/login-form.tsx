"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useLayoutEffect } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/button";
import { Field } from "@/components/field";
import { Message } from "@/components/message";
import { logIn } from "@/features/auth/api/log-in";
import { loginSchema } from "@/features/auth/rules/account";
import { paths } from "@/lib/paths";
import { RequestError } from "@/lib/send";
import type { LoginRequest } from "@/types/api";

export function LoginForm() {
  const { register, handleSubmit, setError, reset, formState } =
    useForm<LoginRequest>({ resolver: zodResolver(loginSchema) });
  const { errors, isSubmitting, isSubmitSuccessful } = formState;
  const isBusy = isSubmitting || isSubmitSuccessful;
  const buttonLabel = isBusy ? "Logging in…" : "Log in";

  useLayoutEffect(() => () => reset(), [reset]);

  async function onSubmit(values: LoginRequest) {
    try {
      await logIn(values);
      window.location.replace(paths.gardens);
    } catch (error) {
      const isWrong = error instanceof RequestError && error.status === 401;
      setError("root", {
        message: isWrong
          ? "The email address or the password is wrong."
          : "We couldn't log you in. Please try again.",
      });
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
        error={errors.emailAddress?.message}
        {...register("emailAddress")}
      />
      <Field
        label="Password"
        type="password"
        autoComplete="current-password"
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
