import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import type { FormEvent } from "react";
import useSWR from "swr";
import { getEntries, updateEntry, deleteEntry } from "../../api";
import type { Entry } from "../../types";

export default function Overview() {
  const {
    data: entries,
    error,
    isLoading,
    mutate,
  } = useSWR("/api/entries", getEntries);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [date, setDate] = useState("");
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [showEmptyError, setShowEmptyError] = useState(false);
  const [alert, setAlert] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const hasEntries = !!entries && entries.length > 0;

  useLayoutEffect(() => {
    if (!listRef.current) {
      return;
    }
    const context = gsap.context(() => {
      gsap.from(listRef.current!.querySelectorAll("li"), {
        opacity: 0,
        y: 13,
        duration: 0.5,
        stagger: 0.08,
      });
    });
    return () => context.revert();
  }, [hasEntries]);

  function startEdit(entry: Entry) {
    setEditingId(entry.id);
    setDate(entry.date.slice(0, 10));
    setTitle(entry.title);
    setText(entry.text);
    setShowEmptyError(false);
    setAlert("");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (editingId === null) {
      return;
    }
    setAlert("");

    if (title.trim() === "" || text.trim() === "") {
      setShowEmptyError(true);
      return;
    }
    setShowEmptyError(false);

    try {
      await updateEntry(editingId, title, text, date || undefined);
      setEditingId(null);
      await mutate();
      setAlert("Eintrag aktualisiert.");
    } catch {
      setAlert("Dein Eintrag konnte nicht aktualisiert werden. Bitte versuche es erneut.");
    }
  }

  async function handleDelete(id: string) {
    setDeleteId(null);
    setAlert("");
    try {
      await deleteEntry(id);
      setEditingId(null);
      await mutate();
      setAlert("Eintrag gelöscht.");
    } catch {
      setAlert("Dein Eintrag konnte nicht gelöscht werden. Bitte versuche es erneut.");
    }
  }

  if (isLoading) {
    return <p>Einträge werden geladen …</p>;
  }

  if (error || !entries) {
    return (
      <div>
        <p>Deine Einträge konnten nicht geladen werden.</p>
        <button onClick={() => mutate()}>Erneut versuchen</button>
      </div>
    );
  }

  if (entries.length === 0) {
    return <p>Noch keine Einträge. Schreibe deinen ersten.</p>;
  }

  const newestFirst = [...entries].sort((a, b) => b.date.localeCompare(a.date));

  const days: { day: string; items: Entry[] }[] = [];
  for (const entry of newestFirst) {
    const day = entry.date.slice(0, 10);
    const last = days[days.length - 1];
    if (last?.day === day) {
      last.items.push(entry);
    } else {
      days.push({ day, items: [entry] });
    }
  }

  return (
    <>
      <h2>Zeitstrahl</h2>
      {alert && <p role="alert">{alert}</p>}
      <div
        ref={listRef}
        className="relative flex flex-col gap-21 before:absolute before:top-0 before:bottom-0 before:left-13 before:w-px before:bg-border"
      >
        {days.map(({ day, items }) => (
          <section key={day} className="flex flex-col gap-13">
            <h3 className="relative ml-34 font-serif text-lg font-normal before:absolute before:top-1/2 before:left-[calc(var(--spacing-13)-var(--spacing-34)+0.5px)] before:h-21 before:w-21 before:-translate-x-1/2 before:-translate-y-1/2 before:rounded-full before:bg-text">
              {day}
            </h3>
            <ul className="m-0 flex list-none flex-col gap-13 p-0">
              {items.map((entry) => (
          <li
            key={entry.id}
            className="relative ml-34 flex flex-col items-start gap-8 rounded-sm border border-border bg-surface p-21 before:absolute before:top-34 before:left-[calc(var(--spacing-13)-var(--spacing-34)-0.5px)] before:h-8 before:w-8 before:-translate-x-1/2 before:-translate-y-1/2 before:rounded-full before:bg-text-muted"
          >
            {editingId === entry.id ? (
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

                {showEmptyError && <p>Bitte Titel und Text ausfüllen.</p>}

                {deleteId === entry.id ? (
                  <>
                    <p>Diesen Eintrag endgültig löschen? Das kann nicht rückgängig gemacht werden.</p>
                    <button type="button" onClick={() => handleDelete(entry.id)}>
                      Löschen
                    </button>
                    <button type="button" onClick={() => setDeleteId(null)}>
                      Abbrechen
                    </button>
                  </>
                ) : (
                  <>
                    <button type="submit">Speichern</button>
                    <button type="button" onClick={() => setEditingId(null)}>
                      Abbrechen
                    </button>
                    <button type="button" onClick={() => setDeleteId(entry.id)}>
                      Löschen
                    </button>
                  </>
                )}
              </form>
            ) : (
              <>
                <h4>{entry.title}</h4>
                <p>{entry.text.slice(0, 100)}</p>
                <button type="button" onClick={() => startEdit(entry)}>
                  Bearbeiten
                </button>
              </>
            )}
          </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
