import { convexQuery } from "@convex-dev/react-query";
import { api } from "@pingchat/convex/api";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, redirect, Navigate, Outlet } from "@tanstack/react-router";
import { useMutation } from "convex/react";
import { deviceName, inviteSearch } from "../lib/session";
import { Onboarding } from "../onboarding";
import { Feedback } from "../feedback";
import { Shell, DeviceContext } from "../shell";

export const Route = createFileRoute("/app")({
  ssr: false,
  validateSearch: inviteSearch,
  beforeLoad: ({ context, search }) => {
    if (!context.isAuthenticated) throw redirect({ to: "/sign-in", search });
  },
  component: App,
});
function App() {
  const { invite } = Route.useSearch();
  const { data: user, error } = useQuery({ ...convexQuery(api.users.me, {}), retry: false });
  const register = useMutation(api.devices.register);
  // Share registration across app remounts during the invite round trip.
  const { data: device, error: failure } = useQuery({
    queryKey: ["session-device", user?._id],
    queryFn: () => register({ name: deviceName(navigator.userAgent) }),
    enabled: !!user,
    staleTime: Infinity,
    gcTime: Infinity,
    retry: false,
  });
  if (error) return <Feedback error={error} />;
  if (user === undefined) return <p>Loading profile…</p>;
  if (!user) return <Onboarding />;
  if (invite) return <Navigate to="/invite/$code" params={{ code: invite }} replace />;
  return (
    <DeviceContext value={device}>
      <Feedback error={failure} />
      <Shell user={user}>
        <Outlet />
      </Shell>
    </DeviceContext>
  );
}
