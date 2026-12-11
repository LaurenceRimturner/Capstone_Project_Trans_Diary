import { useState } from "react";
import type { DeleteEntryButtonProps } from "../../types";

export default function DeleteButton({ onDelete }: DeleteEntryButtonProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  if (!confirmingDelete) {
    return (
      <button
        type="button"
        onClick={() => setConfirmingDelete(true)}
        className="border-error bg-transparent text-error hover:bg-error/10"
      >
        Löschen
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-8 rounded-sm border border-error bg-surface-sunken p-13">
      <p className="text-sm leading-snug text-text">
        Diesen Eintrag endgültig löschen? Das kann nicht rückgängig gemacht
        werden.
      </p>
      <button
        type="button"
        onClick={onDelete}
        className="border-error bg-error text-bg hover:bg-error/80"
      >
        Endgültig löschen
      </button>
      <button type="button" onClick={() => setConfirmingDelete(false)}>
        Abbrechen
      </button>
    </div>
  );
}
