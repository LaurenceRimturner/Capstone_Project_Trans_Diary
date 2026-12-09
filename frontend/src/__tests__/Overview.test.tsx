import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import gsap from "gsap";
import { SWRConfig } from "swr";
import Overview from "../components/Overview/Overview";
import { getEntries, updateEntry, deleteEntry } from "../api";

vi.mock("../api", () => ({
  getEntries: vi.fn(),
  updateEntry: vi.fn(),
  deleteEntry: vi.fn(),
}));

beforeEach(() => {
  vi.resetAllMocks();
});

function renderOverview() {
  render(
    <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>
      <Overview />
    </SWRConfig>,
  );
}

test("lists entries newest first", async () => {
  vi.mocked(getEntries).mockResolvedValue([
    { id: "1", title: "Middle entry", text: "Text", date: "2026-02-01" },
    { id: "2", title: "Newest entry", text: "Text", date: "2026-03-01" },
    { id: "3", title: "Oldest entry", text: "Text", date: "2026-01-01" },
  ]);
  renderOverview();

  const rows = await screen.findAllByRole("listitem");

  expect(rows[0]).toHaveTextContent("Newest entry");
  expect(rows[1]).toHaveTextContent("Middle entry");
  expect(rows[2]).toHaveTextContent("Oldest entry");
});

test("a row shows date, title and the first 100 characters of the text", async () => {
  const longText = "a".repeat(100) + "b".repeat(20);
  vi.mocked(getEntries).mockResolvedValue([
    { id: "1", title: "Long entry", text: longText, date: "2026-03-01" },
    { id: "2", title: "Short entry", text: "Short text", date: "2026-02-01" },
  ]);
  renderOverview();

  const rows = await screen.findAllByRole("listitem");

  expect(rows[0]).toHaveTextContent("2026-03-01");
  expect(rows[0]).toHaveTextContent("Long entry");
  expect(rows[0]).toHaveTextContent("a".repeat(100));
  expect(rows[0]).not.toHaveTextContent("b");
  expect(rows[1]).toHaveTextContent("Short text");
});

test("shows the empty state when there are no entries", async () => {
  vi.mocked(getEntries).mockResolvedValue([]);
  renderOverview();

  expect(
    await screen.findByText("No entries yet. Write your first one."),
  ).toBeInTheDocument();
});

test("shows a loading message while the entries are loading", () => {
  vi.mocked(getEntries).mockReturnValue(new Promise(() => {}));
  renderOverview();

  expect(screen.getByText("Loading entries…")).toBeInTheDocument();
});

test("shows an error and a Retry button that loads the entries again", async () => {
  vi.mocked(getEntries)
    .mockRejectedValueOnce(new Error("failed"))
    .mockResolvedValue([
      { id: "1", title: "Invented entry", text: "Text", date: "2026-03-01" },
    ]);
  renderOverview();

  expect(
    await screen.findByText("Could not load your entries."),
  ).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Retry" }));

  expect(await screen.findByText("Invented entry")).toBeInTheDocument();
  expect(
    screen.queryByText("Could not load your entries."),
  ).not.toBeInTheDocument();
});

const inventedEntry = {
  id: "1",
  title: "Invented title",
  text: "Invented text",
  date: "2026-03-01",
};

async function openEdit() {
  vi.mocked(getEntries).mockResolvedValue([inventedEntry]);
  renderOverview();
  await userEvent.click(await screen.findByRole("button", { name: "Edit" }));
}

test("Edit opens the form with the current values", async () => {
  await openEdit();

  expect(screen.getByLabelText("Date")).toHaveValue("2026-03-01");
  expect(screen.getByLabelText("Title")).toHaveValue("Invented title");
  expect(screen.getByLabelText("Text")).toHaveValue("Invented text");
});

test("saving a changed value shows the new value and the alert", async () => {
  await openEdit();
  vi.mocked(updateEntry).mockResolvedValue({
    ...inventedEntry,
    title: "Invented new title",
  });
  vi.mocked(getEntries).mockResolvedValue([
    { ...inventedEntry, title: "Invented new title" },
  ]);

  await userEvent.clear(screen.getByLabelText("Title"));
  await userEvent.type(screen.getByLabelText("Title"), "Invented new title");
  await userEvent.click(screen.getByRole("button", { name: "Save" }));

  expect(updateEntry).toHaveBeenCalledWith(
    "1",
    "Invented new title",
    "Invented text",
    "2026-03-01",
  );
  expect(await screen.findByRole("alert")).toHaveTextContent("Entry updated.");
  expect(await screen.findByText("Invented new title")).toBeInTheDocument();
  expect(screen.queryByLabelText("Title")).not.toBeInTheDocument();
});

test.each([
  ["title", "Title"],
  ["text", "Text"],
])("saving with an empty %s shows a message and changes nothing", async (_name, label) => {
  await openEdit();

  await userEvent.clear(screen.getByLabelText(label));
  await userEvent.click(screen.getByRole("button", { name: "Save" }));

  expect(updateEntry).not.toHaveBeenCalled();
  expect(
    screen.getByText("Please fill in title and text."),
  ).toBeInTheDocument();
});

test("a failed update shows the alert and keeps the changes in the form", async () => {
  await openEdit();
  vi.mocked(updateEntry).mockRejectedValue(new Error("failed"));

  await userEvent.clear(screen.getByLabelText("Title"));
  await userEvent.type(screen.getByLabelText("Title"), "Invented new title");
  await userEvent.click(screen.getByRole("button", { name: "Save" }));

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Could not update your entry. Please try again.",
  );
  expect(screen.getByLabelText("Title")).toHaveValue("Invented new title");
});

test("Cancel closes the form and changes nothing", async () => {
  await openEdit();

  await userEvent.clear(screen.getByLabelText("Title"));
  await userEvent.type(screen.getByLabelText("Title"), "Invented new title");
  await userEvent.click(screen.getByRole("button", { name: "Cancel" }));

  expect(updateEntry).not.toHaveBeenCalled();
  expect(screen.queryByLabelText("Title")).not.toBeInTheDocument();
  expect(screen.getByText("Invented title")).toBeInTheDocument();
});

test("saving with an empty date does not send a date", async () => {
  await openEdit();
  vi.mocked(updateEntry).mockResolvedValue(inventedEntry);

  await userEvent.clear(screen.getByLabelText("Date"));
  await userEvent.click(screen.getByRole("button", { name: "Save" }));

  expect(updateEntry).toHaveBeenCalledWith(
    "1",
    "Invented title",
    "Invented text",
    undefined,
  );
});

async function openDeleteQuestion() {
  await openEdit();
  await userEvent.click(screen.getByRole("button", { name: "Delete" }));
}

test("Delete asks for confirmation and does not delete yet", async () => {
  await openDeleteQuestion();

  expect(
    screen.getByText("Delete this entry permanently? This cannot be undone."),
  ).toBeInTheDocument();
  expect(deleteEntry).not.toHaveBeenCalled();
});

test("confirming deletes the entry, shows the alert and removes it from the list", async () => {
  await openDeleteQuestion();
  vi.mocked(deleteEntry).mockResolvedValue(undefined);
  vi.mocked(getEntries).mockResolvedValue([
    { id: "2", title: "Other entry", text: "Text", date: "2026-02-01" },
  ]);

  await userEvent.click(screen.getByRole("button", { name: "Delete" }));

  expect(deleteEntry).toHaveBeenCalledWith("1");
  expect(await screen.findByRole("alert")).toHaveTextContent("Entry deleted.");
  expect(screen.queryByText("Invented title")).not.toBeInTheDocument();
  expect(screen.getByText("Other entry")).toBeInTheDocument();
});

test("Cancel in the question keeps the entry", async () => {
  await openDeleteQuestion();

  await userEvent.click(screen.getByRole("button", { name: "Cancel" }));

  expect(deleteEntry).not.toHaveBeenCalled();
  expect(
    screen.queryByText("Delete this entry permanently? This cannot be undone."),
  ).not.toBeInTheDocument();
  expect(screen.getByLabelText("Title")).toHaveValue("Invented title");
});

test("a failed deletion shows the alert and keeps the entry", async () => {
  await openDeleteQuestion();
  vi.mocked(deleteEntry).mockRejectedValue(new Error("failed"));

  await userEvent.click(screen.getByRole("button", { name: "Delete" }));

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Could not delete your entry. Please try again.",
  );
  expect(screen.getByLabelText("Title")).toHaveValue("Invented title");
});

test("the entry cards fade in one after another", async () => {
  const from = vi.spyOn(gsap, "from");
  vi.mocked(getEntries).mockResolvedValue([
    { id: "1", title: "First entry", text: "Text", date: "2026-02-01" },
    { id: "2", title: "Second entry", text: "Text", date: "2026-03-01" },
  ]);
  renderOverview();

  await screen.findAllByRole("listitem");

  expect(from).toHaveBeenCalledWith(
    expect.anything(),
    expect.objectContaining({ opacity: 0, stagger: expect.any(Number) }),
  );
});

test("a Today marker separates upcoming entries from past ones", async () => {
  vi.mocked(getEntries).mockResolvedValue([
    { id: "1", title: "Past entry", text: "Text", date: "2020-01-01" },
    { id: "2", title: "Upcoming entry", text: "Text", date: "2999-01-01" },
  ]);
  renderOverview();

  const rows = await screen.findAllByRole("listitem");
  const marker = screen.getByRole("separator", { name: "Today" });

  expect(rows[0]).toHaveTextContent("Upcoming entry");
  expect(rows[1]).toHaveTextContent("Past entry");
  expect(rows[0].compareDocumentPosition(marker)).toBe(
    Node.DOCUMENT_POSITION_FOLLOWING,
  );
  expect(marker.compareDocumentPosition(rows[1])).toBe(
    Node.DOCUMENT_POSITION_FOLLOWING,
  );
});
