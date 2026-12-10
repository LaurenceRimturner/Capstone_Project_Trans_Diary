import { useState } from "react";
import type { FormEvent } from "react";
import type { EditFormProps } from "../../types";

export default function EditForm({
  entry,
  onSave,
  onCancel,
  onDelete,
}: EditFormProps) {
  const [date, setDate] = useState(entry.date.slice(0, 10));
  const [title, setTitle] = useState(entry.title);
  const [text, setText] = useState(entry.text);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onSave(date, title, text);
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Eintrag bearbeiten</h2>

      <label htmlFor="edit-date">Datum</label>
      <input
        id="edit-date"
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
      />

      <label htmlFor="edit-title">Titel</label>
      <input
        id="edit-title"
        type="text"
        maxLength={100}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <label htmlFor="edit-text">Text</label>
      <textarea
        id="edit-text"
        maxLength={5000}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      {confirmingDelete ? (
        <>
          <p>
            Diesen Eintrag endgültig löschen? Das kann nicht rückgängig gemacht
            werden.
          </p>
          <button type="button" onClick={onDelete}>
            Löschen
          </button>
          <button type="button" onClick={() => setConfirmingDelete(false)}>
            Abbrechen
          </button>
        </>
      ) : (
        <>
          <button type="submit">Speichern</button>
          <button type="button" onClick={onCancel}>
            Abbrechen
          </button>
          <button type="button" onClick={() => setConfirmingDelete(true)}>
            Löschen
          </button>
        </>
      )}
    </form>
  );
}
