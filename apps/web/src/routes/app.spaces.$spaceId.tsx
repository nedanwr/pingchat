import { convexQuery } from "@convex-dev/react-query";
import { api } from "@pingchat/convex/api";
import { Button, DropdownMenu, DropdownMenuItem, Modal } from "@pingchat/ui";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation } from "convex/react";
import { ChevronDown, LogOut, Pencil, UserPlus, Users } from "lucide-react";
import { useState } from "react";
import { Feedback, useAction } from "../feedback";
import { Invites } from "../invites";
import { initials, SpaceForm, type Space } from "../shell";
export const Route = createFileRoute("/app/spaces/$spaceId")({ component: Selected });
function Selected() {
  const { spaceId } = Route.useParams();
  const { data: spaces } = useQuery(convexQuery(api.spaces.list, {}));
  const { data: user } = useQuery(convexQuery(api.users.me, {}));
  const space = spaces?.find((item) => item._id === spaceId);
  if (!space)
    return (
      <main className="m-auto p-6">
        Space unavailable.{" "}
        <Link className="text-accent" to="/app">
          Go home
        </Link>
      </main>
    );
  return <Workspace key={spaceId} space={space} owner={user?._id === space.ownerId} />;
}
function Workspace({ space, owner }: { space: Space; owner: boolean }) {
  const [dialog, setDialog] = useState<"invite" | "rename" | "leave">();
  const close = () => setDialog(undefined);
  const { data, error } = useQuery({
    ...convexQuery(api.spaces.get, { spaceId: space._id }),
    retry: false,
  });
  const leave = useMutation(api.spaces.leave);
  const navigate = useNavigate();
  const action = useAction();
  return (
    <>
      <aside className="bg-panel md:w-60 md:shrink-0">
        <DropdownMenu.Root>
          <DropdownMenu.Trigger className="flex h-16 w-full items-center justify-between gap-3 border-b px-5 text-base font-bold hover:bg-foreground/5">
            <span className="truncate">{space.name}</span>
            <ChevronDown size={18} />
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              align="start"
              sideOffset={4}
              className="w-56 rounded-xl border bg-rail p-1 shadow-lg"
            >
              {owner ? (
                <>
                  <DropdownMenuItem onSelect={() => setDialog("invite")}>
                    <UserPlus />
                    Invite people
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => setDialog("rename")}>
                    <Pencil />
                    Rename Space
                  </DropdownMenuItem>
                </>
              ) : (
                <DropdownMenuItem onSelect={() => setDialog("leave")}>
                  <LogOut />
                  Leave Space
                </DropdownMenuItem>
              )}
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
        <p className="hidden p-5 text-muted md:block">No channels yet</p>
      </aside>
      <main className="min-w-0 flex-1 overflow-auto">
        <div className="mx-auto max-w-2xl p-6 sm:p-12">
          <div className="grid size-16 place-items-center rounded-2xl bg-primary text-xl font-bold text-white">
            {initials(space.name)}
          </div>
          <h1 className="mt-5 mb-4 wrap-anywhere text-3xl">{space.name}</h1>
          {owner && (
            <Button onClick={() => setDialog("invite")}>
              <UserPlus />
              Invite people
            </Button>
          )}
          <Feedback error={error} />
          {data && (
            <>
              <h2 className="mt-10 flex items-center gap-2 border-b pb-3 font-semibold text-muted">
                <Users size={17} />
                Members ({data.members.length})
              </h2>
              <ul className="divide-y">
                {data.members.map((member) => (
                  <li key={member.userId} className="flex items-center gap-3 py-4">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent/15 font-bold text-accent">
                      {initials(member.displayName)}
                    </span>
                    <div className="min-w-0 flex-1 wrap-anywhere">
                      <p className="font-semibold">{member.displayName}</p>
                      <p className="text-muted">@{member.username}</p>
                    </div>
                    {member.userId === space.ownerId && (
                      <span className="text-xs font-semibold text-accent">Owner</span>
                    )}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </main>
      {dialog === "rename" && <SpaceForm space={space} close={close} />}
      {dialog === "invite" && <Invites spaceId={space._id} close={close} />}
      {dialog === "leave" && (
        <Modal title="Leave Space?" onClose={close}>
          <p className="wrap-anywhere">You’ll need an invite to rejoin {space.name}.</p>
          <Feedback error={action.error} />
          <div className="mt-6 flex justify-end gap-3">
            <Button variant="ghost" onClick={close}>
              Cancel
            </Button>
            <Button
              variant="danger"
              disabled={action.busy}
              onClick={() =>
                action.run(async () => {
                  await leave({ spaceId: space._id });
                  await navigate({ to: "/app", replace: true });
                })
              }
            >
              Leave Space
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
