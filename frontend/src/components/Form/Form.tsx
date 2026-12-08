import { useState } from "react";
import type { FormEvent } from "react";
import { createEntry } from "../../api";
import type { FormProps } from "../../types";

const today = () => new Date().toLocaleDateString("en-CA");

export default function Form({ onSaved }: FormProps) {
  const [date, setDate] = useState(today());
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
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
      await createEntry({ date, title, text });
      onSaved?.();
      resetForm();
      setAlert("Entry saved.");
    } catch {
      setAlert("Could not save your entry. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  function handleCancel() {
    resetForm();
    setAlert("");
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>New entry</h2>
      {alert && <p role="alert">{alert}</p>}

      <label htmlFor="date">Date</label>
      <input
        id="date"
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
      />

      <label htmlFor="title">Title</label>
      <input
        id="title"
        type="text"
        maxLength={100}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <p>{title.length}/100</p>
      {showEmptyError && title.trim() === "" && (
        <p>Please fill in title and text.</p>
      )}

      <label htmlFor="text">Text</label>
      <textarea
        id="text"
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
