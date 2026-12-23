import { paths } from "@/lib/paths";

export function LogOutButton() {
  return (
    <form method="post" action={paths.api.logout}>
      <button
        type="submit"
        className="min-h-11 cursor-pointer font-medium underline underline-offset-4"
      >
        Log out
      </button>
    </form>
  );
}
