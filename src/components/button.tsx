import Link from "next/link";

const base =
  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl px-4 font-medium aria-disabled:cursor-wait";

const styles = {
  main: `${base} bg-green-800 text-white hover:bg-green-900`,
  secondary: `${base} border border-stone-500 bg-white text-stone-900 hover:bg-stone-100`,
};

type Kind = keyof typeof styles;

type ButtonProps = React.ComponentProps<"button"> & {
  kind?: Kind;
  busy?: boolean;
};

export function Button({
  kind = "main",
  busy = false,
  onClick,
  ...props
}: ButtonProps) {
  const handleClick: typeof onClick = (event) => {
    if (busy) event.preventDefault();
    else onClick?.(event);
  };

  return (
    <button
      {...props}
      aria-disabled={busy}
      onClick={handleClick}
      className={styles[kind]}
    />
  );
}

type ButtonLinkProps = {
  kind?: Kind;
  href: string;
  children: React.ReactNode;
};

export function ButtonLink({ kind = "main", href, children }: ButtonLinkProps) {
  return (
    <Link href={href} className={styles[kind]}>
      {children}
    </Link>
  );
}
