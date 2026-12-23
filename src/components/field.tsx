import { type ComponentProps, type ReactNode, useId } from "react";

type FieldProps = ComponentProps<"input"> &
  ComponentProps<"textarea"> & {
    label: string;
    hint?: string;
    error?: ReactNode;
  };

export function Field({ label, hint, error, ...props }: FieldProps) {
  const id = useId();
  const hintId = hint && `${id}-hint`;
  const errorId = error ? `${id}-error` : undefined;
  const descriptionIds = [hintId, errorId].filter(Boolean).join(" ");
  const Control = props.rows ? "textarea" : "input";

  return (
    <div>
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      {hint && (
        <p id={hintId} className="text-stone-600">
          {hint}
        </p>
      )}
      <Control
        {...props}
        id={id}
        aria-describedby={descriptionIds || undefined}
        aria-invalid={Boolean(error)}
        className={`mt-1 block min-h-11 w-full rounded-xl bg-white px-3 py-2 placeholder:text-stone-500 ${
          error ? "border-2 border-red-700" : "border border-stone-500"
        }`}
      />
      {error && (
        <p id={errorId} className="mt-1 font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
