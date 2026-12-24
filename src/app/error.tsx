"use client";

import { Button } from "@/components/button";
import { Header } from "@/components/header";
import { getQueryClient } from "@/lib/query-client";

export default function ErrorPage({ retry }: { retry: () => void }) {
  function tryAgain() {
    getQueryClient().clear();
    retry();
  }

  return (
    <>
      <title>Something went wrong - Home Garden</title>
      <Header />
      <main className="mx-auto max-w-5xl px-4 py-6 lg:py-10">
        <h1 className="mb-4 text-3xl font-semibold">Something went wrong</h1>
        <p className="mb-4">It isn&apos;t your fault. Please try again.</p>
        <Button type="button" onClick={tryAgain}>
          Try again
        </Button>
      </main>
    </>
  );
}
