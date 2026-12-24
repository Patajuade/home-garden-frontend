import type { ComponentProps, MouseEvent } from "react";

const styles = {
  main: "bg-green-800 text-white hover:bg-green-900",
  secondary:
    "border border-stone-500 bg-white text-stone-900 hover:bg-stone-100",
  danger: "border border-red-700 bg-white text-red-700 hover:bg-red-50",
  dangerMain: "bg-red-700 text-white hover:bg-red-800",
};

type ButtonProps = ComponentProps<"button"> & {
  kind?: keyof typeof styles;
  busy?: boolean;
  busyLabel?: string;
};

export function Button({
  kind = "main",
  busy = false,
  busyLabel,
  onClick,
  children,
  ...props
}: ButtonProps) {
  const message = busy && busyLabel;

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (busy) event.preventDefault();
    else onClick?.(event);
  }

  return (
    <>
      <button
        {...props}
        aria-disabled={busy}
        onClick={handleClick}
        className={`inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl px-4 font-medium aria-disabled:cursor-wait ${styles[kind]}`}
      >
        {message || children}
      </button>
      {busyLabel && (
        <span role="status" className="sr-only">
          {message}
        </span>
      )}
    </>
  );
}
