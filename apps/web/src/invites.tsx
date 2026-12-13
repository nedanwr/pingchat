import { convexQuery } from "@convex-dev/react-query";
import { api } from "@pingchat/convex/api";
import { Button, Modal } from "@pingchat/ui";
import { useQuery } from "@tanstack/react-query";
import { useMutation } from "convex/react";
import { Link2, Copy } from "lucide-react";
import { useState, useEffect } from "react";
import { Feedback, useAction } from "./feedback";
import type { Space } from "./shell";

export function Invites({ spaceId, close }: { spaceId: Space["_id"]; close: () => void }) {
  const { data, error } = useQuery(convexQuery(api.invites.list, { spaceId }));
  const create = useMutation(api.invites.create);
  const revoke = useMutation(api.invites.revoke);
  const action = useAction();
  const [copied, setCopied] = useState("");
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return (
    <Modal title="Invite people" onClose={close}>
      <p className="mb-4 text-muted">Anyone with a link can join for 7 days.</p>
      <Button
        disabled={action.busy}
        onClick={() =>
          action.run(async () => {
            await create({ spaceId });
          })
        }
      >
        <Link2 />
        Create invite link
      </Button>
      <Feedback error={error ?? action.error} />
      <ul className="mt-5 divide-y">
        {data?.map((invite) => {
          const url = location.origin + "/invite/" + invite.code;
          const expired = invite.expiresAt <= now;
          return (
            <li key={invite._id} className="space-y-2 py-3">
              <p className="select-all break-all">{url}</p>
              <p className="text-xs text-muted">
                {expired ? "Expired" : "Expires"} {new Date(invite.expiresAt).toLocaleString()}
              </p>
              <div className="flex gap-2">
                {!expired && (
                  <Button
                    variant="ghost"
                    disabled={action.busy}
                    onClick={() =>
                      action.run(async () => {
                        await navigator.clipboard.writeText(url);
                        setCopied(url);
                      })
                    }
                  >
                    <Copy />
                    {copied === url ? "Copied" : "Copy link"}
                  </Button>
                )}
                <Button
                  variant="ghost"
                  className="text-danger"
                  disabled={action.busy}
                  onClick={() =>
                    action.run(async () => {
                      await revoke({ inviteId: invite._id });
                    })
                  }
                >
                  Revoke
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </Modal>
  );
}
