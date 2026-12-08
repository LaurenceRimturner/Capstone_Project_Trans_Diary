import { useId, useState } from "react";
import type { FormEvent } from "react";
import { createEntry, updateEntry } from "../../api";
import type { FormProps } from "../../types";

const today = () => new Date().toLocaleDateString("en-CA");

export default function Form({ entry, onSaved, onCancel }: FormProps) {
  const id = useId();
  const [date, setDate] = useState(entry ? entry.date.slice(0, 10) : today());
  const [title, setTitle] = useState(entry?.title ?? "");
  const [text, setText] = useState(entry?.text ?? "");
  const [showEmptyError, setShowEmptyError] = useState(false);
  const [alert, setAlert] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  function resetForm() {
    setDate(today());
    setTitle("");
    setText("");
    setShowEmptyError(false);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAlert("");

    if (title.trim() === "" || text.trim() === "") {
      setShowEmptyError(true);
      return;
    }
    setShowEmptyError(false);

    try {
      setIsSaving(true);
      if (entry) {
        await updateEntry(entry.id, title, text, date);
      } else {
        await createEntry({ date, title, text });
        resetForm();
        setAlert("Entry saved.");
      }
      onSaved?.();
    } catch {
      setAlert(
        entry
          ? "Could not update your entry. Please try again."
          : "Could not save your entry. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  function handleCancel() {
    if (entry) {
      onCancel?.();
      return;
    }
    resetForm();
    setAlert("");
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>{entry ? "Edit entry" : "New entry"}</h2>
      {alert && <p role="alert">{alert}</p>}

      <label htmlFor={`${id}-date`}>Date</label>
      <input
        id={`${id}-date`}
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
      />

      <label htmlFor={`${id}-title`}>Title</label>
      <input
        id={`${id}-title`}
        type="text"
        maxLength={100}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <p>{title.length}/100</p>
      {showEmptyError && title.trim() === "" && (
        <p>Please fill in title and text.</p>
      )}

      <label htmlFor={`${id}-text`}>Text</label>
      <textarea
        id={`${id}-text`}
        maxLength={5000}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      {showEmptyError && text.trim() === "" && (
        <p>Please fill in title and text.</p>
      )}

      <button disabled={isSaving} type="submit">
        Save
      </button>
      <button type="button" onClick={handleCancel}>
        Cancel
      </button>
    </form>
  );
}
