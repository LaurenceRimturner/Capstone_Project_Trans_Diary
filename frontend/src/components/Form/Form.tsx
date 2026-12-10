import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { createEntry } from "../../api";
import Notification from "../Notification/Notification";
import type { AlertMessage, FormProps } from "../../types";

const today = () => new Date().toLocaleDateString("en-CA");

export default function Form({ onSaved, onCancel, defaultDate }: FormProps) {
  const [date, setDate] = useState(defaultDate ?? today());
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [alert, setAlert] = useState<AlertMessage | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!alert) return;
    const timer = setTimeout(() => setAlert(null), 3000);
    return () => clearTimeout(timer);
  }, [alert]);

  function resetForm() {
    setDate(defaultDate ?? today());
    setTitle("");
    setText("");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAlert(null);

    if (title.trim() === "" || text.trim() === "") {
      setAlert({ message: "Bitte Titel und Text eintragen.", type: "error" });
      return;
    }

    try {
      setIsSaving(true);
      await createEntry({ date, title, text });
      resetForm();
      setAlert({ message: "Eintrag gespeichert.", type: "success" });
      onSaved?.();
    } catch {
      setAlert({
        message:
          "Dein Eintrag konnte nicht gespeichert werden. Bitte versuche es erneut.",
        type: "error",
      });
    } finally {
      setIsSaving(false);
    }
  }

  function handleCancel() {
    resetForm();
    setAlert(null);
    onCancel?.();
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Neuer Eintrag</h2>
      {alert && <Notification message={alert.message} type={alert.type} />}

      <label htmlFor="date">Datum</label>
      <input
        id="date"
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
      />

      <label htmlFor="title">Titel</label>
      <input
        id="title"
        type="text"
        maxLength={100}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <label htmlFor="text">Text</label>
      <textarea
        id="text"
        maxLength={5000}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      <button disabled={isSaving} type="submit">
        Speichern
      </button>
      <button type="button" onClick={handleCancel}>
        Abbrechen
      </button>
    </form>
  );
}
