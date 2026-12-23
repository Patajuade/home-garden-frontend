import { Header } from "@/components/header";

export default function LoggedOutLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-md px-4 py-6 lg:py-10">{children}</main>
    </>
  );
}
