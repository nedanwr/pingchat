import { api } from "@pingchat/convex/api";
import { Button, Input } from "@pingchat/ui";
import { useMutation } from "convex/react";
import { useState } from "react";
import { Page } from "./account";
import { Feedback, errorCode, useAction } from "./feedback";
export function Onboarding() {
  const onboard = useMutation(api.users.onboard);
  const [username, setUsername] = useState("");
  const { busy, error, run } = useAction();
  const code = errorCode(error);
  return (
    <Page>
      <div className="space-y-2">
        <h1>Choose your profile</h1>
        <p className="text-muted">You can’t change your username or display name later.</p>
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const displayName = String(new FormData(event.currentTarget).get("displayName"));
          void run(async () => {
            await onboard({ username, displayName });
          });
        }}
      >
        <label>
          Username
          <Input
            value={username}
            onChange={(e) => setUsername(e.target.value.toLowerCase())}
            autoCapitalize="none"
            minLength={3}
            maxLength={32}
            required
          />
          <span className="text-xs text-muted">3–32 letters, digits, underscores or periods</span>
          {code.startsWith("USERNAME_") && <Feedback error={error} />}
        </label>
        <label>
          Display name
          <Input name="displayName" maxLength={32} required />
          {code === "DISPLAY_NAME_INVALID" && <Feedback error={error} />}
        </label>
        {!code.startsWith("USERNAME_") && code !== "DISPLAY_NAME_INVALID" && (
          <Feedback error={error} />
        )}
        <Button disabled={busy}>Continue</Button>
      </form>
    </Page>
  );
}
