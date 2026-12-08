import { useState } from "react";
import useSWR from "swr";
import { getEntries } from "../../api";
import Form from "../Form/Form";

export default function Overview() {
  const {
    data: entries,
    error,
    isLoading,
    mutate,
  } = useSWR("/api/entries", getEntries);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [alert, setAlert] = useState("");

  function handleSaved() {
    setEditingId(null);
    setAlert("Entry updated.");
    mutate();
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
      <ul>
        {newestFirst.map((entry) => (
          <li key={entry.id}>
            {editingId === entry.id ? (
              <Form
                entry={entry}
                onSaved={handleSaved}
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <>
                <span>{entry.date.slice(0, 10)}</span>
                <h3>{entry.title}</h3>
                <p>{entry.text.slice(0, 100)}</p>
                <button
                  onClick={() => {
                    setAlert("");
                    setEditingId(entry.id);
                  }}
                >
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
