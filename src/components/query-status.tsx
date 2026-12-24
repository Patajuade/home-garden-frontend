import type { UseQueryResult } from "@tanstack/react-query";
import { Button } from "@/components/button";

type QueryStatusProps = { query: UseQueryResult; name: string };

export function QueryStatus({ query, name }: QueryStatusProps) {
  return (
    <>
      <div role="status">
        {query.isPending && (
          <p className="rounded-2xl bg-white p-4">{`Loading ${name}…`}</p>
        )}
        {query.isSuccess && (
          <p className="sr-only">{`Finished loading ${name}.`}</p>
        )}
      </div>
      <div role="alert">
        {query.isLoadingError && (
          <div className="rounded-2xl bg-white p-4">
            <p className="mb-3">{`We couldn't load ${name}.`}</p>
            <Button
              type="button"
              kind="secondary"
              onClick={() => query.refetch()}
            >
              Try again
            </Button>
          </div>
        )}
      </div>
    </>
  );
}
