import { convexQuery } from "@convex-dev/react-query";
import { api } from "@pingchat/convex/api";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { authClient } from "../lib/auth-client";

export const Route = createFileRoute("/app")({
  ssr: false,
  beforeLoad: ({ context }) => {
    if (!context.isAuthenticated) throw redirect({ to: "/sign-in" });
  },
  component: App,
});

async function signOut() {
  await authClient.signOut();
  location.assign("/");
}

function App() {
  const { data: user } = useQuery(convexQuery(api.auth.getCurrentUser, {}));

  return (
    <main>
      <p>Signed in as {user?.email}</p>
      <button type="button" onClick={signOut}>
        Sign out
      </button>
    </main>
  );
}
