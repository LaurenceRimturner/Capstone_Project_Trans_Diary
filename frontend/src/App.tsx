import { useSWRConfig } from "swr";
import "./App.css";
import { authClient } from "./auth-client";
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

  async function logout() {
    const { error } = await authClient.signOut();
    if (!error) {
      window.location.reload();
    }
  }

  if (isPending) {
    return (
      <main>
        <p>Loading...</p>
      </main>
    );
  }
  if (authClientError) {
    return (
      <main>
        <p>Couldn't connect.</p>
      </main>
    );
  }
  if (!session) {
    return (
      <main>
        <h1>Trans Diary</h1>
        {signInFailed && (
          <p role="alert">
            Sign in failed. Please try again.
          </p>
        )}
        <button onClick={loginGoogle}>
          Sign in with Google
        </button>
        <button onClick={loginDiscord}>
          Sign in with Discord
        </button>
      </main>
    );
  }

  return (
    <main>
      <h1>Trans Diary</h1>
      <h3>Hello {session.user.name}</h3>
      <button onClick={logout}>
        Sign out
      </button>
      <Form onSaved={() => mutate("/api/entries")} />
      <Overview />
    </main>
  );
}
