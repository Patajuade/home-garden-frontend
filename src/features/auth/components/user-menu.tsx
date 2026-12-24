"use client";

import { useId } from "react";
import { Button } from "@/components/button";
import { QueryStatus } from "@/components/query-status";
import { useUser } from "@/features/auth/api/get-user";
import { paths } from "@/lib/paths";

export function UserMenu() {
  const id = useId();
  const user = useUser();
  const name = [user.data?.firstName, user.data?.lastName]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        aria-label="Your account"
        className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full hover:bg-green-800"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
          className="size-7"
        >
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21a8 8 0 0 1 16 0" />
        </svg>
      </button>
      <div
        id={id}
        popover="auto"
        className="m-auto w-72 max-w-full rounded-2xl border border-stone-300 bg-white p-4 text-stone-900 shadow-lg [position-area:bottom_span-left]"
      >
        <QueryStatus query={user} name="your account" />
        {name && <p className="font-semibold wrap-anywhere">{name}</p>}
        {user.data && (
          <p className="mb-4 wrap-anywhere">{user.data.emailAddress}</p>
        )}
        <form method="post" action={paths.api.logout}>
          <Button type="submit" kind="secondary">
            Log out
          </Button>
        </form>
      </div>
    </>
  );
}
