type KeyFigureProps = { value: string; label: string };

export function KeyFigure({ value, label }: KeyFigureProps) {
  return (
    <p className="shrink-0 rounded-xl bg-green-100 px-3 py-1.5 text-center text-green-900">
      <span className="block text-2xl leading-tight font-semibold">
        {value}
      </span>
      <span className="block text-sm">{label}</span>
    </p>
  );
}
