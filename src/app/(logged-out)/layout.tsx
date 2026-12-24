import { Header } from "@/components/header";

export default function LoggedOutLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Header />
      <main
        tabIndex={-1}
        className="mx-auto max-w-md px-4 py-6 outline-none lg:py-10"
      >
        {children}
      </main>
    </>
  );
}
