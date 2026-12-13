import { Link, createFileRoute } from "@tanstack/react-router";
import { Button } from "@pingchat/ui";
import { MessagesSquare } from "lucide-react";
export const Route = createFileRoute("/")({ component: Home });
function Home() {
  const { isAuthenticated } = Route.useRouteContext();
  return (
    <main className="grid min-h-dvh place-items-center bg-panel px-5 text-center">
      <div>
        <MessagesSquare className="mx-auto mb-6 size-24 -rotate-6 text-accent" strokeWidth={1.6} />
        <h1 className="text-6xl tracking-tighter sm:text-8xl">PingChat</h1>
        <p className="mt-5 text-lg text-muted">Open-source chat for your community.</p>
        <div className="mt-9 flex justify-center gap-3">
          {isAuthenticated ? (
            <Button asChild>
              <Link to="/app">Open app</Link>
            </Button>
          ) : (
            <>
              <Button asChild>
                <Link to="/sign-up">Sign up</Link>
              </Button>
              <Button variant="ghost" className="border" asChild>
                <Link to="/sign-in">Sign in</Link>
              </Button>
            </>
          )}
        </div>
        <p className="mt-6 text-xs text-muted">Pre-alpha</p>
      </div>
    </main>
  );
}
