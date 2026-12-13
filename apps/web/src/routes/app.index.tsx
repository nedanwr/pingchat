import { convexQuery } from "@convex-dev/react-query";
import { api } from "@pingchat/convex/api";
import { Button } from "@pingchat/ui";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Navigate } from "@tanstack/react-router";
import { MessagesSquare, Plus } from "lucide-react";
import { useState } from "react";
import { SpaceForm } from "../shell";
export const Route = createFileRoute("/app/")({ component: Home });
function Home() {
  const { data: spaces } = useQuery(convexQuery(api.spaces.list, {}));
  const [creating, setCreating] = useState(false);
  if (spaces?.length)
    return <Navigate to="/app/spaces/$spaceId" params={{ spaceId: spaces[0]._id }} replace />;
  return (
    <main className="m-auto max-w-sm space-y-5 p-6 text-center">
      <MessagesSquare className="mx-auto size-16 text-accent" />
      <h1>Your first Space</h1>
      <p className="text-muted">
        Create a Space for your community, or open an invite link to join an existing one.
      </p>
      <Button onClick={() => setCreating(true)}>
        <Plus />
        Create a Space
      </Button>
      {creating && <SpaceForm close={() => setCreating(false)} />}
    </main>
  );
}
