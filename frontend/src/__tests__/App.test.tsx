import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import gsap from "gsap";
import { SWRConfig } from "swr";
import App from "../App";
import { authClient } from "../auth-client";
import { createEntry, getEntries } from "../api";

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
}));

function setSession(session: { user: { id: string; name: string } } | null) {
  vi.mocked(authClient.useSession).mockReturnValue({
    data: session,
    isPending: false,
    error: null,
  } as never);
}

afterEach(() => {
  vi.unstubAllGlobals();
});

beforeEach(() => {
  vi.resetAllMocks();
  window.history.pushState({}, "", "/");
});

test("signed out user only sees the sign-in page", () => {
  setSession(null);
  render(<App />);

  expect(
    screen.getByRole("button", { name: "Mit Google anmelden" }),
  ).toBeInTheDocument();
  expect(
    screen.queryByRole("button", { name: "Abmelden" }),
  ).not.toBeInTheDocument();
});

test("clicking the sign-in button starts the sign in and returns to the app", async () => {
  setSession(null);
  render(<App />);

  await userEvent.click(
    screen.getByRole("button", { name: "Mit Google anmelden" }),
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
    "Anmeldung fehlgeschlagen. Bitte versuche es erneut.",
  );
  expect(
    screen.getByRole("button", { name: "Mit Google anmelden" }),
  ).toBeInTheDocument();
});

test("signed in user can sign out", async () => {
  setSession({ user: { id: "user-a", name: "Test User" } });
  vi.mocked(authClient.signOut).mockResolvedValue({} as never);
  render(<App />);

  await userEvent.click(screen.getByRole("button", { name: "Abmelden" }));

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

  expect(screen.queryByText("Einträge werden geladen …")).not.toBeInTheDocument();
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

test("shows the form and the overview on one page", async () => {
  setSession({ user: { id: "user-a", name: "Test User" } });
  vi.mocked(getEntries).mockResolvedValue([]);
  renderApp();

  expect(screen.getByLabelText("Titel")).toBeInTheDocument();
  expect(
    await screen.findByText("Noch keine Einträge. Schreibe deinen ersten."),
  ).toBeInTheDocument();
});

test("a saved entry appears in the overview without reloading the page", async () => {
  setSession({ user: { id: "user-a", name: "Test User" } });
  vi.mocked(getEntries)
    .mockResolvedValueOnce([])
    .mockResolvedValue([
      {
        id: "1",
        title: "Invented title",
        text: "Invented text",
        date: "2026-03-01",
      },
    ]);
  vi.mocked(createEntry).mockResolvedValue({
    id: "1",
    title: "Invented title",
    text: "Invented text",
    date: "2026-03-01",
  });
  renderApp();
  await screen.findByText("Noch keine Einträge. Schreibe deinen ersten.");

  await userEvent.type(screen.getByLabelText("Titel"), "Invented title");
  await userEvent.type(screen.getByLabelText("Text"), "Invented text");
  await userEvent.click(screen.getByRole("button", { name: "Speichern" }));

  expect(await screen.findByText("Invented title")).toBeInTheDocument();
  expect(
    screen.queryByText("Noch keine Einträge. Schreibe deinen ersten."),
  ).not.toBeInTheDocument();
});

test("signing out reloads the page so no entries stay in memory", async () => {
  setSession({ user: { id: "user-a", name: "Test User" } });
  vi.mocked(getEntries).mockResolvedValue([]);
  vi.mocked(authClient.signOut).mockResolvedValue({} as never);
  const reload = vi.fn();
  vi.stubGlobal("location", { ...window.location, reload });
  renderApp();

  await userEvent.click(screen.getByRole("button", { name: "Abmelden" }));

  await waitFor(() => expect(reload).toHaveBeenCalled());
});

test("when signing out fails the page is not reloaded", async () => {
  setSession({ user: { id: "user-a", name: "Test User" } });
  vi.mocked(getEntries).mockResolvedValue([]);
  vi.mocked(authClient.signOut).mockResolvedValue({
    error: { message: "failed" },
  } as never);
  const reload = vi.fn();
  vi.stubGlobal("location", { ...window.location, reload });
  renderApp();

  await userEvent.click(screen.getByRole("button", { name: "Abmelden" }));

  await waitFor(() => expect(authClient.signOut).toHaveBeenCalled());
  expect(reload).not.toHaveBeenCalled();
});

test("the page fades in", () => {
  const from = vi.spyOn(gsap, "from");
  setSession(null);
  render(<App />);

  expect(from).toHaveBeenCalledWith(
    screen.getByRole("main"),
    expect.objectContaining({ opacity: 0 }),
  );
});

test("the header shows the app name but not the user's name", async () => {
  setSession({ user: { id: "1", name: "Test Person" } });
  vi.mocked(getEntries).mockResolvedValue([]);
  render(
    <SWRConfig value={{ provider: () => new Map() }}>
      <App />
    </SWRConfig>,
  );

  expect(screen.getByRole("heading", { name: "Spira" })).toBeInTheDocument();
  expect(screen.queryByText(/Test Person/)).not.toBeInTheDocument();
  await screen.findByText("Noch keine Einträge. Schreibe deinen ersten.");
});
