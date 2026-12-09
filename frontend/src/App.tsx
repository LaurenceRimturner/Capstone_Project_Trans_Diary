import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { useSWRConfig } from "swr";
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

  const mainRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      gsap.from(mainRef.current, { opacity: 0, y: 13, duration: 0.5 });
    });
    return () => context.revert();
  }, []);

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
      <main ref={mainRef} className="mx-auto max-w-[680px] p-21">
        <p>Loading...</p>
      </main>
    );
  }
  if (authClientError) {
    return (
      <main ref={mainRef} className="mx-auto max-w-[680px] p-21">
        <p>Couldn't connect.</p>
      </main>
    );
  }
  if (!session) {
    return (
      <main ref={mainRef} className="mx-auto max-w-[680px] p-21">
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
    <main ref={mainRef} className="mx-auto max-w-[680px] p-21">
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
