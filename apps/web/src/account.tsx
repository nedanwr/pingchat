import { Link } from "@tanstack/react-router";
import { Button, Input } from "@pingchat/ui";
import { MessagesSquare } from "lucide-react";
import { useState, type ReactNode } from "react";
import { authClient } from "./lib/auth-client";

export function Brand() {
  return (
    <Link to="/" className="inline-flex items-center gap-2 text-xl font-bold tracking-tight">
      <MessagesSquare className="size-8 text-accent" />
      PingChat
    </Link>
  );
}

export function Page({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-panel p-5">
      <div className="w-full max-w-sm space-y-8 wrap-anywhere">
        <Brand />
        {children}
      </div>
    </main>
  );
}

export function Account({ signup = false, invite }: { signup?: boolean; invite?: string }) {
  const [error, setError] = useState<string>();
  const [sent, setSent] = useState<string>();
  const [busy, setBusy] = useState(false);
  const action = signup ? "Sign up" : "Sign in";
  async function submit(form: FormData) {
    setBusy(true);
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    const callbackURL = invite ? "/app?invite=" + invite : "/app";
    try {
      const result = signup
        ? await authClient.signUp.email({
            name: String(form.get("name")),
            email,
            password,
            callbackURL,
          })
        : await authClient.signIn.email({ email, password });
      if (result.error) setError(result.error.message ?? "Please try again.");
      else if (signup) setSent(email);
      else location.assign(callbackURL);
    } catch {
      setError("Could not connect. Please try again.");
    }
    setBusy(false);
  }
  return (
    <Page>
      {sent ? (
        <div className="space-y-3">
          <h1>Check your email</h1>
          <p>We sent a verification link to {sent}.</p>
        </div>
      ) : (
        <>
          <h1>{action}</h1>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void submit(new FormData(event.currentTarget));
            }}
          >
            {signup && (
              <label>
                Name
                <Input name="name" autoComplete="name" required />
              </label>
            )}
            <label>
              Email
              <Input name="email" type="email" autoComplete="email" required />
            </label>
            <label>
              Password
              <Input
                name="password"
                type="password"
                minLength={signup ? 8 : undefined}
                autoComplete={signup ? "new-password" : "current-password"}
                required
              />
            </label>
            {error && <p role="alert">{error}</p>}
            <Button disabled={busy}>{action}</Button>
          </form>
          <p className="text-muted">
            {signup ? "Already have an account?" : "New to PingChat?"}{" "}
            <Link
              className="font-semibold text-accent"
              to={signup ? "/sign-in" : "/sign-up"}
              search={{ invite }}
            >
              {signup ? "Sign in" : "Sign up"}
            </Link>
          </p>
        </>
      )}
    </Page>
  );
}
