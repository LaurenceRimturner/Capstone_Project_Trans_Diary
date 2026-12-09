import { Fragment, useLayoutEffect, useRef, useState } from "react";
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

  const today = new Date().toLocaleDateString("en-CA");
  const firstPastId = newestFirst.find((e) => e.date.slice(0, 10) <= today)?.id;

  return (
    <>
      <h2 className="mb-21">Timeline</h2>
      {alert && <p role="alert">{alert}</p>}
      <ul
        ref={listRef}
        className="relative m-0 list-none p-0 before:absolute before:top-0 before:bottom-0 before:left-13 before:w-px before:bg-border"
      >
        {newestFirst.map((entry) => {
          const isUpcoming = entry.date.slice(0, 10) > today;
          return (
          <Fragment key={entry.id}>
          {entry.id === firstPastId && (
            <li
              role="separator"
              aria-label="Today"
              className="relative my-21 flex items-center gap-13 pl-34"
            >
              <span className="absolute top-1/2 left-3 h-21 w-21 -translate-y-1/2 rounded-full bg-text" />
              <span className="font-serif text-xl">Today</span>
              <span className="h-px flex-1 bg-border" />
            </li>
          )}
          <li
            className={
              isUpcoming
                ? "relative mb-13 ml-34 rounded-md border border-dashed border-border p-21 before:absolute before:top-21 before:-left-[calc(var(--spacing-21)+var(--spacing-3))] before:h-8 before:w-8 before:rounded-full before:border before:border-text-muted before:bg-bg"
                : "relative mb-13 ml-34 rounded-md border border-border bg-surface p-21 before:absolute before:top-21 before:-left-[calc(var(--spacing-21)+var(--spacing-3))] before:h-8 before:w-8 before:rounded-full before:bg-text-muted"
            }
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
                <span className="text-sm text-text-muted">
                  {entry.date.slice(0, 10)}
                </span>
                <h3 className="my-5">{entry.title}</h3>
                <p>{entry.text.slice(0, 100)}</p>
                <button type="button" onClick={() => startEdit(entry)}>
                  Edit
                </button>
              </>
            )}
          </li>
          </Fragment>
          );
        })}
      </ul>
    </>
  );
}
