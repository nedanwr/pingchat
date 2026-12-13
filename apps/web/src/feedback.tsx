import { ConvexError } from "convex/values";
import { useState } from "react";
const messages: Record<string, string> = {
  UNAUTHENTICATED: "Your session ended. Sign in again.",
  EMAIL_NOT_VERIFIED: "Verify your email before signing in.",
  NOT_ONBOARDED: "Finish setting up your profile first.",
  ALREADY_ONBOARDED: "Your profile already exists. Reload this page.",
  USERNAME_INVALID: "Use 3–32 lowercase letters, digits, underscores or periods.",
  USERNAME_TAKEN: "That username is taken. Try another.",
  DISPLAY_NAME_INVALID: "Enter a display name of 1–32 characters.",
  DEVICE_NAME_INVALID: "Could not register this device.",
  SPACE_NAME_INVALID: "Enter a Space name of 1–100 characters.",
  NOT_FOUND: "This item is no longer available.",
  FORBIDDEN: "Only the Space owner can do that.",
  OWNER_CANNOT_LEAVE: "Owners cannot leave their Space.",
  INVITE_INVALID: "This invite has expired or been revoked.",
};
export function errorCode(error: unknown): string {
  return error instanceof ConvexError ? error.data.code : "";
}
export function Feedback({ error }: { error: unknown }) {
  return error ? (
    <p role="alert">{messages[errorCode(error)] ?? "Something went wrong. Please try again."}</p>
  ) : null;
}
export function useAction() {
  const [error, setError] = useState<unknown>();
  const [busy, setBusy] = useState(false);
  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(undefined);
    try {
      await action();
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, run };
}
