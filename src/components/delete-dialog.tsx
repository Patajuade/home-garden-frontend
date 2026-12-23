import type { UseMutationResult } from "@tanstack/react-query";
import { type RefObject, useId, useLayoutEffect } from "react";
import { Button } from "@/components/button";
import { Message } from "@/components/message";

type DeleteDialogProps = {
  ref: RefObject<HTMLDialogElement | null>;
  name: string;
  warning: string;
  errorMessage: string;
  deletion: UseMutationResult<Response, Error, number>;
  onConfirm: () => void;
};

export function DeleteDialog({
  ref,
  name,
  warning,
  errorMessage,
  deletion,
  onConfirm,
}: DeleteDialogProps) {
  const titleId = useId();
  const buttonLabel = deletion.isPending ? "Deleting…" : "Delete";

  useLayoutEffect(() => {
    const dialog = ref.current;
    return () => dialog?.close();
  }, [ref]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className="m-auto w-full max-w-[min(28rem,calc(100%-2rem))] rounded-2xl p-6 wrap-anywhere backdrop:bg-black/50"
    >
      <h2 id={titleId} className="mb-2 text-xl font-semibold">
        Delete “{name}”?
      </h2>
      <p className="mb-4">{warning}</p>
      {deletion.isError && <Message kind="failure">{errorMessage}</Message>}
      <div className="mt-6 flex justify-end gap-3">
        <Button
          type="button"
          kind="secondary"
          onClick={() => ref.current?.close()}
        >
          Cancel
        </Button>
        <Button
          type="button"
          kind="dangerMain"
          busy={deletion.isPending}
          onClick={onConfirm}
        >
          {buttonLabel}
        </Button>
      </div>
    </dialog>
  );
}
