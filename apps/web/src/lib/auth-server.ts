import { convexBetterAuthReactStart } from "@convex-dev/better-auth/react-start";

// Server-side URLs are read at runtime: inside Docker they point at the
// backend container, not the browser-facing address.
export const { handler, getToken } = convexBetterAuthReactStart({
  convexUrl: process.env.CONVEX_URL!,
  convexSiteUrl: process.env.CONVEX_SITE_URL!,
});
