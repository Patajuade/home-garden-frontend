import { type ComponentProps, useId } from "react";

type RadioGroupProps = Omit<ComponentProps<"input">, "type" | "value"> & {
  legend: string;
  options: Record<string, string>;
  error?: string;
};

export function RadioGroup({
  legend,
  options,
  error,
  ...props
}: RadioGroupProps) {
  const id = useId();
  const errorId = error && `${id}-error`;

  return (
    <fieldset aria-describedby={errorId}>
      <legend className="font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-x-5">
        {Object.entries(options).map(([value, label]) => (
          <label
            key={value}
            className="inline-flex min-h-11 items-center gap-2"
          >
            <input
              {...props}
              type="radio"
              value={value}
              className="size-5 accent-green-800"
            />
            {label}
          </label>
        ))}
      </div>
      {error && (
        <p id={errorId} className="font-medium text-red-700">
          {error}
        </p>
      )}
    </fieldset>
  );
}
