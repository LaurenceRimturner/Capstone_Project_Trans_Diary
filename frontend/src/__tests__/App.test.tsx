import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SWRConfig } from "swr";
import App from "../App";
import { authClient } from "../auth-client";
import { getEntries, getEntry } from "../api";

// Replace the real auth client, so no server is needed
vi.mock("../auth-client", () => ({
  authClient: {
    useSession: vi.fn(),
    signIn: { social: vi.fn() },
    signOut: vi.fn(),
  },
}));

vi.mock("../api", () => ({
  createEntry: vi.fn(),
  getEntries: vi.fn(),
  getEntry: vi.fn(),
}));

function setSession(session: { user: { id: string; name: string } } | null) {
  vi.mocked(authClient.useSession).mockReturnValue({
    data: session,
    isPending: false,
    error: null,
  } as never);
}

beforeEach(() => {
  vi.resetAllMocks();
  window.history.pushState({}, "", "/");
});

test("signed out user only sees the sign-in page", () => {
  setSession(null);
  render(<App />);

  expect(
    screen.getByRole("button", { name: "Sign in with Google" }),
  ).toBeInTheDocument();
  expect(
    screen.queryByRole("button", { name: "Sign out" }),
  ).not.toBeInTheDocument();
});

test("clicking the sign-in button starts the sign in and returns to the app", async () => {
  setSession(null);
  render(<App />);

  await userEvent.click(
    screen.getByRole("button", { name: "Sign in with Google" }),
  );

  expect(authClient.signIn.social).toHaveBeenCalledWith({
    provider: "google",
    callbackURL: "/",
  });
});

test("shows an alert and stays on the sign-in page when the provider returns an error", () => {
  setSession(null);
  window.history.pushState({}, "", "/?error=access_denied");
  render(<App />);

  expect(screen.getByRole("alert")).toHaveTextContent(
    "Sign in failed. Please try again.",
  );
  expect(
    screen.getByRole("button", { name: "Sign in with Google" }),
  ).toBeInTheDocument();
});

test("signed in user can sign out", async () => {
  setSession({ user: { id: "user-a", name: "Test User" } });
  vi.mocked(authClient.signOut).mockResolvedValue({} as never);
  render(<App />);

  await userEvent.click(screen.getByRole("button", { name: "Sign out" }));

  expect(authClient.signOut).toHaveBeenCalled();
});

function renderApp() {
  render(
    <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>
      <App />
    </SWRConfig>,
  );
}

test("signed out user does not see the overview and no entries are requested", () => {
  setSession(null);
  renderApp();

  expect(screen.queryByText("Loading entries…")).not.toBeInTheDocument();
  expect(screen.queryByText("New entry")).not.toBeInTheDocument();
  expect(getEntries).not.toHaveBeenCalled();
});

test("signed in user starts on the overview", async () => {
  setSession({ user: { id: "user-a", name: "Test User" } });
  vi.mocked(getEntries).mockResolvedValue([
    { id: "1", title: "Invented entry", text: "Text", date: "2026-03-01" },
  ]);
  renderApp();

  expect(await screen.findByText("Invented entry")).toBeInTheDocument();
});

test("clicking an entry shows the full entry and Back to overview returns to the list", async () => {
  setSession({ user: { id: "user-a", name: "Test User" } });
  vi.mocked(getEntries).mockResolvedValue([
    { id: "1", title: "Invented entry", text: "Short", date: "2026-03-01" },
  ]);
  vi.mocked(getEntry).mockResolvedValue({
    id: "1",
    title: "Invented entry",
    text: "Full invented text",
    date: "2026-03-01",
  });
  renderApp();

  await userEvent.click(await screen.findByText("Invented entry"));

  expect(await screen.findByText("Full invented text")).toBeInTheDocument();
  await userEvent.click(
    screen.getByRole("button", { name: "Back to overview" }),
  );
  expect(await screen.findByText("Short")).toBeInTheDocument();
});

test("New entry opens the entry form", async () => {
  setSession({ user: { id: "user-a", name: "Test User" } });
  vi.mocked(getEntries).mockResolvedValue([]);
  renderApp();

  await userEvent.click(
    await screen.findByRole("button", { name: "New entry" }),
  );

  expect(screen.getByLabelText("Title")).toBeInTheDocument();
});
