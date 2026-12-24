import type { UseQueryResult } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { Button } from "@/components/button";

type QueryStatusProps = {
  query: UseQueryResult;
  name: string;
  skeleton: ReactNode;
};

export function QueryStatus({ query, name, skeleton }: QueryStatusProps) {
  const errorMessage = query.isLoadingError
    ? `We couldn't load ${name}.`
    : `We couldn't refresh ${name}. What you see may be out of date.`;

  return (
    <>
      <div role="status">
        {query.isPending && (
          <>
            <p className="sr-only">{`Loading ${name}…`}</p>
            {skeleton}
          </>
        )}
        {query.isSuccess && (
          <p className="sr-only">{`Finished loading ${name}.`}</p>
        )}
      </div>
      <div className={query.isError ? "mb-3 rounded-2xl bg-white p-4" : ""}>
        <div role="alert">
          {query.isError && <p className="mb-3">{errorMessage}</p>}
        </div>
        {query.isError && (
          <Button
            type="button"
            kind="secondary"
            busy={query.isFetching}
            busyLabel="Trying again…"
            onClick={() => query.refetch()}
          >
            Try again
          </Button>
        )}
      </div>
    </>
  );
}
