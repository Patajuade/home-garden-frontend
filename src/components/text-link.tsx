import Link from "next/link";
import type { ReactNode } from "react";

type TextLinkProps = { href: string; children: ReactNode };

export function TextLink({ href, children }: TextLinkProps) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center text-green-900 underline underline-offset-4"
    >
      {children}
    </Link>
  );
}
