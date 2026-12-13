import { convexQuery } from "@convex-dev/react-query";
import { api } from "@pingchat/convex/api";
import { Button, Input, Modal } from "@pingchat/ui";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { useMutation } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { LogOut, MessagesSquare, Plus } from "lucide-react";
import { createContext, useState, type ReactNode } from "react";
import { Feedback, useAction } from "./feedback";
import { authClient } from "./lib/auth-client";

export type Space = FunctionReturnType<typeof api.spaces.list>[number];
type User = NonNullable<FunctionReturnType<typeof api.users.me>>;
export const DeviceContext = createContext<
  FunctionReturnType<typeof api.devices.register> | undefined
>(undefined);

export function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => Array.from(word)[0])
    .join("")
    .toUpperCase();
}
export function Shell({ user, children }: { user: User; children: ReactNode }) {
  const { data: spaces, error } = useQuery(convexQuery(api.spaces.list, {}));
  const [creating, setCreating] = useState(false);
  return (
    <div className="flex h-dvh">
      <nav
        aria-label="Spaces"
        className="flex w-16 shrink-0 flex-col items-center gap-3 overflow-auto bg-rail py-4 sm:w-20"
      >
        <Link to="/app" aria-label="PingChat home" className="mb-1 border-b pb-4 text-accent">
          <MessagesSquare size={32} />
        </Link>
        {spaces?.map((space) => (
          <Link
            key={space._id}
            to="/app/spaces/$spaceId"
            params={{ spaceId: space._id }}
            title={space.name}
            aria-label={space.name}
            className="grid size-11 shrink-0 place-items-center rounded-2xl bg-background font-bold hover:bg-primary hover:text-white data-[status=active]:bg-primary data-[status=active]:text-white"
          >
            {initials(space.name)}
          </Link>
        ))}
        <Button
          variant="ghost"
          aria-label="Create a Space"
          title="Create a Space"
          className="size-11 shrink-0 rounded-2xl border border-dashed p-0 text-accent [&_svg]:size-5"
          onClick={() => setCreating(true)}
        >
          <Plus />
        </Button>
        <Button
          className="mt-auto shrink-0"
          variant="ghost"
          aria-label="Sign out"
          title={"Sign out @" + user.username}
          onClick={async () => {
            await authClient.signOut();
            location.assign("/");
          }}
        >
          <LogOut />
        </Button>
      </nav>
      <div className="flex min-w-0 flex-1 flex-col md:flex-row">
        {error ? <Feedback error={error} /> : !spaces ? <p>Loading Spaces…</p> : children}
      </div>
      {creating && <SpaceForm close={() => setCreating(false)} />}
    </div>
  );
}
export function SpaceForm({ space, close }: { space?: Space; close: () => void }) {
  const create = useMutation(api.spaces.create);
  const rename = useMutation(api.spaces.rename);
  const navigate = useNavigate();
  const { busy, run, error } = useAction();
  return (
    <Modal onClose={close} title={space ? "Rename Space" : "Create a Space"}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const name = String(new FormData(event.currentTarget).get("name"));
          void run(async () => {
            if (space) await rename({ spaceId: space._id, name });
            else {
              const spaceId = await create({ name });
              await navigate({ to: "/app/spaces/$spaceId", params: { spaceId } });
            }
            close();
          });
        }}
      >
        <label>
          Space name
          <Input name="name" defaultValue={space?.name} required maxLength={100} />
        </label>
        <Feedback error={error} />
        <Button disabled={busy}>{space ? "Save changes" : "Create Space"}</Button>
      </form>
    </Modal>
  );
}
