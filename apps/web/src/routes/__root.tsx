import stylesheet from "@pingchat/ui/styles.css?url";
import { ConvexBetterAuthProvider } from "@convex-dev/better-auth/react";
import type { ConvexQueryClient } from "@convex-dev/react-query";
import type { QueryClient } from "@tanstack/react-query";
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRouteWithContext,
  useRouteContext,
} from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { authClient } from "../lib/auth-client";
import { getToken } from "../lib/auth-server";

const getAuthToken = createServerFn({ method: "GET" }).handler(() => getToken());

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient;
  convexQueryClient: ConvexQueryClient;
}>()({
  head: () => ({
    links: [{ rel: "stylesheet", href: stylesheet }],
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "PingChat" },
    ],
  }),
  beforeLoad: async ({ context }) => {
    const token = await getAuthToken();
    // serverHttpClient only exists during SSR.
    if (token) context.convexQueryClient.serverHttpClient?.setAuth(token);
    return { isAuthenticated: !!token, token };
  },
  component: RootComponent,
  shellComponent: RootDocument,
});

function RootComponent() {
  const { convexQueryClient, token } = useRouteContext({ from: Route.id });
  return (
    <ConvexBetterAuthProvider
      client={convexQueryClient.convexClient}
      authClient={authClient}
      initialToken={token}
    >
      <Outlet />
    </ConvexBetterAuthProvider>
  );
}

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}
