import useSWR from "swr";
import { getEntries } from "../../api";

export const ENTRIES_KEY = "/api/entries";

export default function Overview() {
  const {
    data: entries,
    error,
    isLoading,
    mutate,
  } = useSWR(ENTRIES_KEY, getEntries);

  if (isLoading) {
    return <p className="status-line">Loading entries…</p>;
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

  const newestFirst = [...entries].sort((a, b) =>
    b.date.localeCompare(a.date),
  );

  return (
    <div>
      <ul>
        {newestFirst.map((entry, index) => {
          const day = entry.date.slice(0, 10);
          const previousEntry = newestFirst[index - 1];
          const isNewDay =
            !previousEntry || previousEntry.date.slice(0, 10) !== day;

          return (
            <li key={entry.id}>
              {isNewDay && <h2>{day}</h2>}
              <h3>{entry.title}</h3>
              <p>{entry.text.slice(0, 100)}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
