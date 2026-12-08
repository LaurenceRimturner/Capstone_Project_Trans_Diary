import type { Entry, CreateEntryInput } from "./types";

export const getEntries = async (): Promise<Entry[]> => {
  const res = await fetch("/api/entries");

  if (!res.ok) {
    throw new Error("Could not load entries");
  }

  return res.json();
};

export const createEntry = async (input: CreateEntryInput): Promise<Entry> => {
  const res = await fetch("/api/entries", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!res.ok) {
    throw new Error("Could not save entry");
  }

  return res.json();
};
