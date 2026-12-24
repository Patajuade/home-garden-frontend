import { Providers } from "@/app/(logged-in)/_components/providers";
import { Header } from "@/components/header";
import { ReloadOnBack } from "@/features/auth/components/reload-on-back";
import { UserMenu } from "@/features/auth/components/user-menu";

export default function LoggedInLayout({ children }: LayoutProps<"/">) {
  return (
    <Providers>
      <ReloadOnBack />
      <Header>
        <UserMenu />
      </Header>
      <main
        tabIndex={-1}
        className="mx-auto max-w-5xl px-4 py-6 outline-none lg:py-10"
      >
        {children}
      </main>
    </Providers>
  );
}
