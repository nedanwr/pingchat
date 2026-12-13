import { convexQuery } from "@convex-dev/react-query";
import { api } from "@pingchat/convex/api";
import { Button } from "@pingchat/ui";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation } from "convex/react";
import { Page } from "../account";
import { Feedback, useAction } from "../feedback";

export const Route = createFileRoute("/invite/$code")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(convexQuery(api.invites.lookup, params)),
  component: Invite,
});
function Invite() {
  const { isAuthenticated } = Route.useRouteContext();
  const { code } = Route.useParams();
  const { data: invite } = useSuspenseQuery(convexQuery(api.invites.lookup, { code }));
  const { data: user, error: profileError } = useQuery({
    ...convexQuery(api.users.me, {}),
    enabled: isAuthenticated,
    retry: false,
  });
  const navigate = useNavigate();
  const accept = useMutation(api.invites.accept);
  const { busy, error, run } = useAction();
  if (!invite?.valid)
    return (
      <Page>
        <h1>{invite ? "Invite expired" : "Invalid invite"}</h1>
        <p>Ask the Space owner for a new link.</p>
      </Page>
    );
  return (
    <Page>
      <div className="space-y-2">
        <p className="text-muted">You’re invited to join</p>
        <h1>{invite.spaceName}</h1>
      </div>
      {!isAuthenticated ? (
        <div className="flex gap-2">
          <Button asChild>
            <Link to="/sign-in" search={{ invite: code }}>
              Sign in to join
            </Link>
          </Button>
          <Button asChild variant="ghost">
            <Link to="/sign-up" search={{ invite: code }}>
              Sign up
            </Link>
          </Button>
        </div>
      ) : (
        <Button
          disabled={busy || user === undefined}
          onClick={() =>
            run(async () => {
              if (!user) {
                await navigate({ to: "/app", search: { invite: code } });
                return;
              }
              const spaceId = await accept({ code });
              await navigate({ to: "/app/spaces/$spaceId", params: { spaceId } });
            })
          }
        >
          Join Space
        </Button>
      )}
      <Feedback error={profileError ?? error} />
    </Page>
  );
}
