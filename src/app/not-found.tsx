import type { Metadata } from "next";
import { ButtonLink } from "@/components/button";
import { Header } from "@/components/header";
import { LogOutButton } from "@/features/auth/components/log-out-button";
import { paths } from "@/lib/paths";

export const metadata: Metadata = { title: "Page not found - Home Garden" };

export default function NotFoundPage() {
  return (
    <>
      <Header>
        <LogOutButton />
      </Header>
      <main className="mx-auto max-w-5xl px-4 py-6 lg:py-10">
        <h1 className="mb-4 text-3xl font-semibold">
          We can&apos;t find this page
        </h1>
        <p className="mb-4">The address may be wrong.</p>
        <ButtonLink href={paths.gardens}>Back to my gardens</ButtonLink>
      </main>
    </>
  );
}
