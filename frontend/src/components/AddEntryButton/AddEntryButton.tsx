import { useState } from "react";
import Form from "../Form/Form";
import type { AddEntryButtonProps } from "../../types";

export default function AddEntryButton({ day, onSaved }: AddEntryButtonProps) {
  const [addMode, setAddMode] = useState(false);

  return (
    <>
      {addMode ? (
        <div>
          <Form
            defaultDate={day}
            onCancel={() => setAddMode(false)}
            onSaved={() => {
              setAddMode(false);
              onSaved();
            }}
          />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setAddMode(true)}
          className="min-h-55 w-full border-dashed border-border bg-transparent text-sm text-text-subtle hover:border-border-strong hover:bg-transparent hover:text-text-muted"
        >
          Eintrag hinzufügen
        </button>
      )}
    </>
  );
}
