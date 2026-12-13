import { createFileRoute } from "@tanstack/react-router";
import { Account } from "../account";
import { inviteSearch } from "../lib/session";
export const Route = createFileRoute("/sign-up")({
  ssr: false,
  validateSearch: inviteSearch,
  component: Screen,
});
function Screen() {
  return <Account signup invite={Route.useSearch().invite} />;
}
