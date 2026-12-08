import { useState } from "react";
import { mutate } from "swr";
import "./App.css";
import { authClient } from "./auth-client";
import Form from "./components/Form/Form";
import Overview, { ENTRIES_KEY } from "./components/Overview/Overview";

type View =
  | { name: "overview" }
  | { name: "new" };

export default function App() {
  const {
    data: session,
    isPending,
    error: authClientError,
  } = authClient.useSession();

  const [view, setView] = useState<View>({ name: "overview" });

  const signInFailed = window.location.search.includes("error");

  function loginGoogle() {
    authClient.signIn.social({ provider: "google", callbackURL: "/" });
  }
  function loginDiscord() {
    authClient.signIn.social({ provider: "discord", callbackURL: "/" });
  }

  function logout() {
    authClient.signOut();
  }

  if (isPending) {
    return (
      <main className="auth-screen">
        <p className="message">Loading...</p>
      </main>
    );
  }
  if (authClientError) {
    return (
      <main className="auth-screen">
        <p className="message message--error">Couldn't connect.</p>
      </main>
    );
  }
  if (!session) {
    return (
      <main className="auth-screen">
        <h1>Trans Diary</h1>
        {signInFailed && (
          <p role="alert" className="message message--error">
            Sign in failed. Please try again.
          </p>
        )}
        <button className="login-button" onClick={loginGoogle}>
          Sign in with Google
        </button>
        <button className="login-button" onClick={loginDiscord}>
          Sign in with Discord
        </button>
      </main>
    );
  }

  return (
    <main>
      <h1>Trans Diary</h1>
      <h3>Hello {session.user.name}</h3>
      <button className="login-button" onClick={logout}>
        Sign out
      </button>
      {view.name === "overview" && (
        <Overview
          onNew={() => setView({ name: "new" })}
        />
      )}
      {view.name === "new" && (
        <div>
          <button onClick={() => setView({ name: "overview" })}>
            Back to overview
          </button>
          <Form onSaved={() => mutate(ENTRIES_KEY)} />
        </div>
      )}
    </main>
  );
}
