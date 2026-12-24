import type { Metadata } from "next";
import { TextLink } from "@/components/text-link";
import { RegisterForm } from "@/features/auth/components/register-form";
import { paths } from "@/lib/paths";

export const metadata: Metadata = { title: "Create an account - Home Garden" };

export default function RegisterPage() {
  const logInLink = <TextLink href={paths.login}>Log in</TextLink>;

  return (
    <>
      <h1 className="mb-4 text-3xl font-semibold">Create an account</h1>
      <RegisterForm />
      <p className="mt-2">Already have an account? {logInLink}</p>
    </>
  );
}
