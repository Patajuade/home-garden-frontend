import * as z from "zod";

const emailAddress = z.email("Enter an email address, like name@example.com");

export const loginSchema = z.object({
  emailAddress,
  password: z.string().min(1, "Enter your password"),
});

const passwordMessage = "Use 8 to 72 characters";

export const registerSchema = z.object({
  emailAddress,
  password: z
    .string()
    .min(8, passwordMessage)
    .refine(
      (password) => new TextEncoder().encode(password).length <= 72,
      passwordMessage,
    ),
});
