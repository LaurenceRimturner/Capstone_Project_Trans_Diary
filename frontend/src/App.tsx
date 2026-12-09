import { useSWRConfig } from "swr";
import { authClient } from "./auth-client";
import Notification from "./components/Notification/Notification";
import Header from "./components/Header/Header";
import Form from "./components/Form/Form";
import Overview from "./components/Overview/Overview";

export default function App() {
  const {
    data: session,
    isPending,
    error: authClientError,
  } = authClient.useSession();

  const { mutate } = useSWRConfig();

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
      <main className="mx-auto max-w-page p-21">
        <Header />
        <p>Lädt …</p>
      </main>
    );
  }
  if (authClientError) {
    return (
      <main className="mx-auto max-w-page p-21">
        <Header />
        <p>Verbindung fehlgeschlagen.</p>
      </main>
    );
  }
  if (!session) {
    return (
      <main className="mx-auto max-w-page p-21">
        <Header />
        {signInFailed && (
          <Notification
            message="Anmeldung fehlgeschlagen. Bitte versuche es erneut."
            type="error"
          />
        )}
        <button onClick={loginGoogle}>
          Mit Google anmelden
        </button>
        <button onClick={loginDiscord}>
          Mit Discord anmelden
        </button>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-page p-21">
      <Header onLogout={logout} />
      <div id="notifications" />
      <Form onSaved={() => mutate("/api/entries")} />
      <Overview />
    </main>
  );
}
