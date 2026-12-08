import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SWRConfig } from "swr";
import EntryDetail from "../components/EntryDetail/EntryDetail";
import { getEntry } from "../api";

vi.mock("../api", () => ({
  getEntry: vi.fn(),
}));

beforeEach(() => {
  vi.resetAllMocks();
});

function renderDetail(onBack = vi.fn()) {
  render(
    <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>
      <EntryDetail id="42" onBack={onBack} />
    </SWRConfig>,
  );
}

test("shows the full title, text and date of the entry", async () => {
  const longText = "c".repeat(300);
  vi.mocked(getEntry).mockResolvedValue({
    id: "42",
    title: "Invented title",
    text: longText,
    date: "2026-03-01",
  });
  renderDetail();

  expect(await screen.findByText("Invented title")).toBeInTheDocument();
  expect(screen.getByText(longText)).toBeInTheDocument();
  expect(screen.getByText("2026-03-01")).toBeInTheDocument();
  expect(getEntry).toHaveBeenCalledWith("42");
});

test("shows an error and a Retry button that loads the entry again", async () => {
  vi.mocked(getEntry)
    .mockRejectedValueOnce(new Error("failed"))
    .mockResolvedValue({
      id: "42",
      title: "Invented title",
      text: "Invented text",
      date: "2026-03-01",
    });
  renderDetail();

  expect(
    await screen.findByText("Could not load your entry."),
  ).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Retry" }));

  expect(await screen.findByText("Invented title")).toBeInTheDocument();
});

test("Back to overview calls onBack", async () => {
  vi.mocked(getEntry).mockResolvedValue({
    id: "42",
    title: "Invented title",
    text: "Invented text",
    date: "2026-03-01",
  });
  const onBack = vi.fn();
  renderDetail(onBack);

  await userEvent.click(
    await screen.findByRole("button", { name: "Back to overview" }),
  );

  expect(onBack).toHaveBeenCalled();
});
