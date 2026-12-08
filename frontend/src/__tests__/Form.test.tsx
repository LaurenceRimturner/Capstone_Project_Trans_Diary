import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Form from "../components/Form/Form";
import { createEntry, updateEntry } from "../api";
import type { Entry } from "../types";

vi.mock("../api", () => ({
  createEntry: vi.fn(),
  updateEntry: vi.fn(),
}));

const today = () => new Date().toLocaleDateString("en-CA");

beforeEach(() => {
  vi.resetAllMocks();
});

async function fillIn(title: string, text: string) {
  if (title) {
    await userEvent.type(screen.getByLabelText("Title"), title);
  }
  if (text) {
    await userEvent.type(screen.getByLabelText("Text"), text);
  }
}

test("saving a filled in form stores the entry and shows the alert", async () => {
  vi.mocked(createEntry).mockResolvedValue({
    id: "1",
    title: "Invented title",
    text: "Invented text",
    date: today(),
  });
  render(<Form />);

  await fillIn("Invented title", "Invented text");
  await userEvent.click(screen.getByRole("button", { name: "Save" }));

  expect(createEntry).toHaveBeenCalledWith({
    date: today(),
    title: "Invented title",
    text: "Invented text",
  });
  expect(await screen.findByRole("alert")).toHaveTextContent("Entry saved.");
});

test.each([
  ["empty title", "", "Invented text"],
  ["whitespace title", "   ", "Invented text"],
  ["empty text", "Invented title", ""],
  ["whitespace text", "Invented title", "   "],
])("%s: nothing is stored and a message is shown", async (_name, title, text) => {
  render(<Form />);

  await fillIn(title, text);
  await userEvent.click(screen.getByRole("button", { name: "Save" }));

  expect(createEntry).not.toHaveBeenCalled();
  expect(
    screen.getByText("Please fill in title and text."),
  ).toBeInTheDocument();
});

test("the title stops at 100 characters and the counter shows 100/100", async () => {
  render(<Form />);

  await userEvent.type(screen.getByLabelText("Title"), "a".repeat(101));

  expect(screen.getByLabelText("Title")).toHaveValue("a".repeat(100));
  expect(screen.getByText("100/100")).toBeInTheDocument();
});

test("today's date is used when the date is not changed", async () => {
  vi.mocked(createEntry).mockResolvedValue({
    id: "1",
    title: "T",
    text: "X",
    date: today(),
  });
  render(<Form />);

  expect(screen.getByLabelText("Date")).toHaveValue(today());
  await fillIn("T", "X");
  await userEvent.click(screen.getByRole("button", { name: "Save" }));

  expect(createEntry).toHaveBeenCalledWith(
    expect.objectContaining({ date: today() }),
  );
});

test("when the server is unreachable an alert is shown and the input is kept", async () => {
  vi.mocked(createEntry).mockRejectedValue(new Error("network"));
  render(<Form />);

  await fillIn("Invented title", "Invented text");
  await userEvent.click(screen.getByRole("button", { name: "Save" }));

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Could not save your entry. Please try again.",
  );
  expect(screen.getByLabelText("Title")).toHaveValue("Invented title");
  expect(screen.getByLabelText("Text")).toHaveValue("Invented text");
});

test("cancel with unsaved input stores nothing and clears the form", async () => {
  render(<Form />);

  await fillIn("Invented title", "Invented text");
  await userEvent.click(screen.getByRole("button", { name: "Cancel" }));

  expect(createEntry).not.toHaveBeenCalled();
  expect(screen.getByLabelText("Title")).toHaveValue("");
  expect(screen.getByLabelText("Text")).toHaveValue("");
});

test("the message is shown once for each empty field", async () => {
  render(<Form />);

  await userEvent.click(screen.getByRole("button", { name: "Save" }));

  expect(screen.getAllByText("Please fill in title and text.")).toHaveLength(2);
});

test("the message is shown only for the empty field", async () => {
  render(<Form />);

  await fillIn("", "Invented text");
  await userEvent.click(screen.getByRole("button", { name: "Save" }));

  expect(screen.getAllByText("Please fill in title and text.")).toHaveLength(1);
});

test("clicking Save twice stores the entry only once", async () => {
  let finishSaving: (entry: Entry) => void = () => {};
  vi.mocked(createEntry).mockReturnValue(
    new Promise((resolve) => {
      finishSaving = resolve;
    }),
  );
  render(<Form />);

  await fillIn("Invented title", "Invented text");
  await userEvent.click(screen.getByRole("button", { name: "Save" }));
  await userEvent.click(screen.getByRole("button", { name: "Save" }));

  expect(createEntry).toHaveBeenCalledTimes(1);
  finishSaving({
    id: "1",
    title: "Invented title",
    text: "Invented text",
    date: today(),
  });
  expect(await screen.findByRole("alert")).toHaveTextContent("Entry saved.");
});

test("onSaved is called after the entry was saved", async () => {
  vi.mocked(createEntry).mockResolvedValue({
    id: "1",
    title: "Invented title",
    text: "Invented text",
    date: today(),
  });
  const onSaved = vi.fn();
  render(<Form onSaved={onSaved} />);

  await fillIn("Invented title", "Invented text");
  await userEvent.click(screen.getByRole("button", { name: "Save" }));

  await screen.findByRole("alert");
  expect(onSaved).toHaveBeenCalledTimes(1);
});

test("onSaved is not called when saving fails", async () => {
  vi.mocked(createEntry).mockRejectedValue(new Error("network"));
  const onSaved = vi.fn();
  render(<Form onSaved={onSaved} />);

  await fillIn("Invented title", "Invented text");
  await userEvent.click(screen.getByRole("button", { name: "Save" }));

  await screen.findByRole("alert");
  expect(onSaved).not.toHaveBeenCalled();
});

const inventedEntry: Entry = {
  id: "1",
  title: "Invented title",
  text: "Invented text",
  date: "2026-03-01T00:00:00.000Z",
};

test("edit mode: the fields contain the current values", () => {
  render(<Form entry={inventedEntry} />);

  expect(screen.getByLabelText("Date")).toHaveValue("2026-03-01");
  expect(screen.getByLabelText("Title")).toHaveValue("Invented title");
  expect(screen.getByLabelText("Text")).toHaveValue("Invented text");
});

test("edit mode: Save updates the entry and calls onSaved", async () => {
  vi.mocked(updateEntry).mockResolvedValue(inventedEntry);
  const onSaved = vi.fn();
  render(<Form entry={inventedEntry} onSaved={onSaved} />);

  await userEvent.type(screen.getByLabelText("Title"), " changed");
  await userEvent.click(screen.getByRole("button", { name: "Save" }));

  expect(updateEntry).toHaveBeenCalledWith(
    "1",
    "Invented title changed",
    "Invented text",
    "2026-03-01",
  );
  expect(createEntry).not.toHaveBeenCalled();
  await waitFor(() => expect(onSaved).toHaveBeenCalled());
});

test("edit mode: an empty title is not saved", async () => {
  render(<Form entry={inventedEntry} />);

  await userEvent.clear(screen.getByLabelText("Title"));
  await userEvent.click(screen.getByRole("button", { name: "Save" }));

  expect(updateEntry).not.toHaveBeenCalled();
  expect(
    screen.getByText("Please fill in title and text."),
  ).toBeInTheDocument();
});

test("edit mode: a failed update shows the alert and keeps the changes", async () => {
  vi.mocked(updateEntry).mockRejectedValue(new Error("failed"));
  const onSaved = vi.fn();
  render(<Form entry={inventedEntry} onSaved={onSaved} />);

  await userEvent.type(screen.getByLabelText("Title"), " changed");
  await userEvent.click(screen.getByRole("button", { name: "Save" }));

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Could not update your entry. Please try again.",
  );
  expect(screen.getByLabelText("Title")).toHaveValue("Invented title changed");
  expect(onSaved).not.toHaveBeenCalled();
});

test("edit mode: Cancel calls onCancel and stores nothing", async () => {
  const onCancel = vi.fn();
  render(<Form entry={inventedEntry} onCancel={onCancel} />);

  await userEvent.click(screen.getByRole("button", { name: "Cancel" }));

  expect(onCancel).toHaveBeenCalled();
  expect(updateEntry).not.toHaveBeenCalled();
});
