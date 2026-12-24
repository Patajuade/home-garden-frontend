import * as z from "zod";
import { commonPasswords } from "@/features/auth/rules/common-passwords";
import { typedText } from "@/lib/typed-values";

const emailAddress = z.email("Enter an email address, like name@example.com");

export const loginSchema = z.object({
  emailAddress,
  password: z.string().min(1, "Enter your password"),
});

const MAX_PASSWORD_BYTES = 72;

function sizeInBytes(text: string) {
  return new TextEncoder().encode(text).length;
}

const newPassword = z
  .string()
  .min(15, "Use at least 15 characters")
  .refine(
    (password) => sizeInBytes(password) <= MAX_PASSWORD_BYTES,
    "This password is too long",
  )
  .refine(
    (password) => !commonPasswords.includes(password.toLowerCase()),
    "This password is too easy to guess",
  );

const optionalName = typedText(60).transform((text) => text || null);

export const registerSchema = z
  .object({
    firstName: optionalName,
    lastName: optionalName,
    emailAddress,
    password: newPassword,
    confirmPassword: z.string(),
  })
  .refine(
    ({ emailAddress, password }) =>
      password.toLowerCase() !== emailAddress.toLowerCase(),
    { path: ["password"], error: "Don't use your email address" },
  )
  .refine(({ password, confirmPassword }) => password === confirmPassword, {
    path: ["confirmPassword"],
    error: "The two passwords are different",
  });

export type RegisterValues = z.infer<typeof registerSchema>;
