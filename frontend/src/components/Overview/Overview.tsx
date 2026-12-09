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
  const listRef = useRef<HTMLUListElement>(null);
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
      setAlert("Entry updated.");
    } catch {
      setAlert("Could not update your entry. Please try again.");
    }
  }

  async function handleDelete(id: string) {
    setDeleteId(null);
    setAlert("");
    try {
      await deleteEntry(id);
      setEditingId(null);
      await mutate();
      setAlert("Entry deleted.");
    } catch {
      setAlert("Could not delete your entry. Please try again.");
    }
  }

  if (isLoading) {
    return <p>Loading entries…</p>;
  }

  if (error || !entries) {
    return (
      <div>
        <p>Could not load your entries.</p>
        <button onClick={() => mutate()}>Retry</button>
      </div>
    );
  }

  if (entries.length === 0) {
    return <p>No entries yet. Write your first one.</p>;
  }

  const newestFirst = [...entries].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <>
      {alert && <p role="alert">{alert}</p>}
      <ul ref={listRef} className="list-none p-0">
        {newestFirst.map((entry) => (
          <li
            key={entry.id}
            className="mb-13 rounded-md border border-border bg-surface p-21"
          >
            {editingId === entry.id ? (
              <form onSubmit={handleSubmit}>
                <h2>Edit entry</h2>

                <label htmlFor="edit-date">Date</label>
                <input
                  id="edit-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />

                <label htmlFor="edit-title">Title</label>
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

                {showEmptyError && <p>Please fill in title and text.</p>}

                {deleteId === entry.id ? (
                  <>
                    <p>Delete this entry permanently? This cannot be undone.</p>
                    <button type="button" onClick={() => handleDelete(entry.id)}>
                      Delete
                    </button>
                    <button type="button" onClick={() => setDeleteId(null)}>
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button type="submit">Save</button>
                    <button type="button" onClick={() => setEditingId(null)}>
                      Cancel
                    </button>
                    <button type="button" onClick={() => setDeleteId(entry.id)}>
                      Delete
                    </button>
                  </>
                )}
              </form>
            ) : (
              <>
                <span>{entry.date.slice(0, 10)}</span>
                <h3>{entry.title}</h3>
                <p>{entry.text.slice(0, 100)}</p>
                <button type="button" onClick={() => startEdit(entry)}>
                  Edit
                </button>
              </>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
