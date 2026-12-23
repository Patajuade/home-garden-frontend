type ButtonProps = React.ComponentProps<"button"> & { busy?: boolean };

export function Button({ busy = false, onClick, ...props }: ButtonProps) {
  const handleClick: typeof onClick = (event) => {
    if (busy) event.preventDefault();
    else onClick?.(event);
  };

  return (
    <button
      {...props}
      aria-disabled={busy}
      onClick={handleClick}
      className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl bg-green-800 px-4 font-medium text-white hover:bg-green-900 aria-disabled:cursor-wait"
    />
  );
}
