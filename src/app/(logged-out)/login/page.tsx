import type { Metadata } from "next";
import { Suspense } from "react";
import { Message } from "@/components/message";
import { TextLink } from "@/components/text-link";
import { LoginForm } from "@/features/auth/components/login-form";
import { paths } from "@/lib/paths";

export const metadata: Metadata = { title: "Log in - Home Garden" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  const registerLink = (
    <TextLink href={paths.register}>Create an account</TextLink>
  );

  return (
    <>
      <h1 className="mb-4 text-3xl font-semibold">Log in</h1>
      <Suspense>
        {searchParams.then(
          ({ account }) =>
            account === "ready" && (
              <div className="mb-4">
                <Message kind="success">
                  Your account is ready. You can log in now.
                </Message>
              </div>
            ),
        )}
      </Suspense>
      <LoginForm />
      <p className="mt-2">No account yet? {registerLink}</p>
    </>
  );
}
