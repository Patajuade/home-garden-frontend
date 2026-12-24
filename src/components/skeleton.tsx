export function Skeleton({ className }: { className: string }) {
  return (
    <div
      className={`rounded-lg bg-stone-200 motion-safe:animate-pulse ${className}`}
    />
  );
}
