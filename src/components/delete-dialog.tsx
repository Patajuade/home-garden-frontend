import type { UseMutationResult } from "@tanstack/react-query";
import { Button } from "@/components/button";
import { Dialog } from "@/components/dialog";
import { Message } from "@/components/message";

type DeleteDialogProps = {
  name: string;
  warning: string;
  errorMessage: string;
  deletion: UseMutationResult<Response, Error, number>;
  onConfirm: () => void;
  onClose: () => void;
};

export function DeleteDialog({
  name,
  warning,
  errorMessage,
  deletion,
  onConfirm,
  onClose,
}: DeleteDialogProps) {
  const buttonLabel = deletion.isPending ? "Deleting…" : "Delete";

  return (
    <Dialog title={`Delete “${name}”?`} onClose={onClose}>
      <p className="mb-4">{warning}</p>
      {deletion.isError && <Message kind="failure">{errorMessage}</Message>}
      <div className="mt-6 flex justify-end gap-3">
        <Button
          type="button"
          kind="secondary"
          busy={deletion.isPending}
          onClick={onClose}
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
