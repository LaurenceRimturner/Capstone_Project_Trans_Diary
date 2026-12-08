import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SWRConfig } from "swr";
import Overview from "../components/Overview/Overview";
import { getEntries } from "../api";

vi.mock("../api", () => ({
  getEntries: vi.fn(),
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

test("shows the date only once for entries of the same day", async () => {
  vi.mocked(getEntries).mockResolvedValue([
    { id: "1", title: "First of the day", text: "Text", date: "2026-03-01" },
    { id: "2", title: "Second of the day", text: "Text", date: "2026-03-01" },
    { id: "3", title: "Other day", text: "Text", date: "2026-02-01" },
  ]);
  renderOverview();

  await screen.findByText("First of the day");

  expect(screen.getAllByText("2026-03-01")).toHaveLength(1);
  expect(screen.getAllByText("2026-02-01")).toHaveLength(1);
  expect(screen.getAllByRole("listitem")).toHaveLength(3);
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
