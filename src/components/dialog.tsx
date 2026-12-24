import type { UseMutationResult } from "@tanstack/react-query";
import {
  type ReactNode,
  type SyntheticEvent,
  useId,
  useLayoutEffect,
  useRef,
} from "react";
import { Button } from "@/components/button";
import { Message } from "@/components/message";

const buttons = {
  save: { label: "Save", busyLabel: "Saving…", kind: "main" },
  delete: { label: "Delete", busyLabel: "Deleting…", kind: "dangerMain" },
} as const;

type DialogProps = {
  title: string;
  kind: keyof typeof buttons;
  mutation: Pick<UseMutationResult, "isPending" | "isSuccess" | "isError">;
  errorMessage: string;
  onSubmit: () => void;
  onClose: () => void;
  children: ReactNode;
};

export function Dialog({
  title,
  kind,
  mutation,
  errorMessage,
  onSubmit,
  onClose,
  children,
}: DialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const button = buttons[kind];
  const isBusy = mutation.isPending || mutation.isSuccess;
  const closedBy = isBusy ? "none" : "closerequest";

  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  function handleClose(event: SyntheticEvent<HTMLDialogElement>) {
    if (!event.currentTarget.open) onClose();
  }

  function handleSubmit(event: SyntheticEvent) {
    event.preventDefault();
    onSubmit();
  }

  return (
    <dialog
      ref={dialog}
      closedby={closedBy}
      aria-labelledby={titleId}
      onClose={handleClose}
      className="m-auto w-full max-w-[min(32rem,calc(100%-2rem))] rounded-2xl p-4 wrap-anywhere backdrop:bg-black/50 sm:p-6"
    >
      <h2 id={titleId} className="mb-4 text-xl font-semibold">
        {title}
      </h2>
      <form
        noValidate
        autoComplete="off"
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-4"
      >
        {children}
        <Message kind="failure">{mutation.isError && errorMessage}</Message>
        <div className="mt-2 flex flex-wrap justify-end gap-3">
          <Button
            type="button"
            kind="secondary"
            busy={isBusy}
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            kind={button.kind}
            busy={isBusy}
            busyLabel={button.busyLabel}
          >
            {button.label}
          </Button>
        </div>
      </form>
    </dialog>
  );
}
