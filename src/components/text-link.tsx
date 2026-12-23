import Link from "next/link";

type TextLinkProps = { href: string; children: React.ReactNode };

export function TextLink({ href, children }: TextLinkProps) {
  return (
    <Link href={href} className="text-green-900 underline underline-offset-4">
      {children}
    </Link>
  );
}
