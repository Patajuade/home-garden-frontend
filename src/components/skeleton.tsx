export function Skeleton() {
  return (
    <div className="rounded-2xl bg-white p-4 motion-safe:animate-pulse">
      <div className="mb-3 h-5 w-1/2 rounded bg-stone-200" />
      <div className="h-4 w-3/4 rounded bg-stone-200" />
    </div>
  );
}
