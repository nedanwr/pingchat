import { Link, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const { isAuthenticated } = Route.useRouteContext();
  return (
    <main>
      <h1>PingChat</h1>
      <p>Open-source chat. Pre-alpha.</p>
      {isAuthenticated ? (
        <Link to="/app">Open app</Link>
      ) : (
        <p>
          <Link to="/sign-up">Sign up</Link> · <Link to="/sign-in">Sign in</Link>
        </p>
      )}
    </main>
  );
}
