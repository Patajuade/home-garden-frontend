import type { UseMutationResult } from "@tanstack/react-query";
import type { RefObject } from "react";
import { Button } from "@/components/button";
import { Dialog } from "@/components/dialog";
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
  const buttonLabel = deletion.isPending ? "Deleting…" : "Delete";

  return (
    <Dialog ref={ref} title={`Delete “${name}”?`}>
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
    </Dialog>
  );
}
