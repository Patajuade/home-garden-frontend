import { useId } from "react";

type FieldProps = React.ComponentProps<"input"> & {
  label: string;
  hint?: string;
  error?: React.ReactNode;
};

export function Field({ label, hint, error, ...props }: FieldProps) {
  const id = useId();
  const hintId = hint && `${id}-hint`;
  const errorId = error ? `${id}-error` : undefined;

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
      <input
        {...props}
        id={id}
        aria-describedby={
          [hintId, errorId].filter(Boolean).join(" ") || undefined
        }
        aria-invalid={Boolean(error)}
        className={`mt-1 block min-h-11 w-full rounded-xl bg-white px-3 ${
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
