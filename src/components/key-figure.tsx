const styles = {
  area: "bg-green-100 text-green-900",
  humidity: "bg-sky-100 text-sky-900",
};

type KeyFigureProps = {
  kind: keyof typeof styles;
  value: string;
  label?: string;
};

export function KeyFigure({ kind, value, label }: KeyFigureProps) {
  return (
    <span
      className={`block w-fit shrink-0 rounded-xl px-3 py-1.5 text-center ${styles[kind]}`}
    >
      <span className="block text-2xl leading-tight font-semibold">
        {value}
      </span>
      {label && <span className="block text-sm">{label}</span>}
    </span>
  );
}
