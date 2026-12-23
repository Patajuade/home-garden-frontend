import Link from "next/link";

export function Header({ children }: { children?: React.ReactNode }) {
  return (
    <header className="bg-green-900 text-white">
      <div className="mx-auto flex min-h-14 max-w-5xl items-center justify-between px-4">
        <Link
          href="/"
          prefetch={false}
          className="inline-flex min-h-11 items-center text-lg font-semibold"
        >
          Home Garden
        </Link>
        {children}
      </div>
    </header>
  );
}
