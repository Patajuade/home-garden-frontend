import { useId } from "react";

type FieldInfo = {
  label: string;
  hint?: string;
  error?: React.ReactNode;
};

type FieldLayoutProps = FieldInfo & {
  children: (control: {
    id: string;
    className: string;
    "aria-describedby"?: string;
    "aria-invalid": boolean;
  }) => React.ReactNode;
};

function FieldLayout({ label, hint, error, children }: FieldLayoutProps) {
  const id = useId();
  const hintId = hint && `${id}-hint`;
  const errorId = error ? `${id}-error` : undefined;
  const descriptionIds = [hintId, errorId].filter(Boolean).join(" ");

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
      {children({
        id,
        "aria-describedby": descriptionIds || undefined,
        "aria-invalid": Boolean(error),
        className: `mt-1 block min-h-11 w-full rounded-xl bg-white px-3 placeholder:text-stone-500 ${
          error ? "border-2 border-red-700" : "border border-stone-500"
        }`,
      })}
      {error && (
        <p id={errorId} className="mt-1 font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

type FieldProps = FieldInfo & React.ComponentProps<"input">;

export function Field({ label, hint, error, ...props }: FieldProps) {
  return (
    <FieldLayout label={label} hint={hint} error={error}>
      {(control) => <input {...props} {...control} />}
    </FieldLayout>
  );
}

type TextAreaFieldProps = FieldInfo & React.ComponentProps<"textarea">;

export function TextAreaField({
  label,
  hint,
  error,
  ...props
}: TextAreaFieldProps) {
  return (
    <FieldLayout label={label} hint={hint} error={error}>
      {(control) => (
        <textarea
          {...props}
          {...control}
          className={`${control.className} py-2`}
        />
      )}
    </FieldLayout>
  );
}
