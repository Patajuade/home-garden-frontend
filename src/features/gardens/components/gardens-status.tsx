import { Button } from "@/components/button";

type GardensStatusProps = { isError: boolean; onRetry: () => void };

export function GardensStatus({ isError, onRetry }: GardensStatusProps) {
  if (isError) {
    return (
      <div role="alert" className="rounded-2xl bg-white p-4">
        <p className="mb-3">We couldn&apos;t load your gardens.</p>
        <Button type="button" kind="secondary" onClick={onRetry}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <p role="status" className="rounded-2xl bg-white p-4">
      Loading your gardens…
    </p>
  );
}
