import useSWR from "swr";
import { getEntries } from "../../api";
import type { OverviewProps } from "../../types";

export const ENTRIES_KEY = "/api/entries";

export default function Overview({ onNew }: OverviewProps) {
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
    return (
      <div>
        <p>No entries yet. Write your first one.</p>
        <button onClick={onNew}>New entry</button>
      </div>
    );
  }

  const newestFirst = [...entries].sort((a, b) =>
    b.date.localeCompare(a.date),
  );

  return (
    <div>
      <button onClick={onNew}>New entry</button>
      <ul>
        {newestFirst.map((entry) => (
          <li key={entry.id}>
            <span>{entry.date.slice(0, 10)}</span>
            <h3>{entry.title}</h3>
            <p>{entry.text.slice(0, 100)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
