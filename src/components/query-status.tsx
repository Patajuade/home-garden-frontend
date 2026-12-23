import type { UseQueryResult } from "@tanstack/react-query";
import { Button } from "@/components/button";

type QueryStatusProps = { query: UseQueryResult; name: string };

export function QueryStatus({ query, name }: QueryStatusProps) {
  return (
    <>
      {query.isPending && (
        <p role="status" className="rounded-2xl bg-white p-4">
          Loading {name}…
        </p>
      )}
      {query.isLoadingError && (
        <div role="alert" className="rounded-2xl bg-white p-4">
          <p className="mb-3">We couldn&apos;t load {name}.</p>
          <Button
            type="button"
            kind="secondary"
            onClick={() => query.refetch()}
          >
            Try again
          </Button>
        </div>
      )}
    </>
  );
}
