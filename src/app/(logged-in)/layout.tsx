import { Providers } from "@/app/(logged-in)/_components/providers";
import { Header } from "@/components/header";
import { LogOutButton } from "@/features/auth/components/log-out-button";
import { ReloadOnBack } from "@/features/auth/components/reload-on-back";

export default function LoggedInLayout({ children }: LayoutProps<"/">) {
  return (
    <Providers>
      <ReloadOnBack />
      <Header>
        <LogOutButton />
      </Header>
      {children}
    </Providers>
  );
}
