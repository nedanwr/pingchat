export function inviteSearch(search: Record<string, unknown>): { invite?: string } {
  const { invite } = search;
  return { invite: typeof invite === "string" && /^[\w-]{16}$/.test(invite) ? invite : undefined };
}
export function deviceName(agent: string) {
  const browser = agent.includes("Edg/")
    ? "Edge"
    : /Firefox|FxiOS/.test(agent)
      ? "Firefox"
      : /Chrome|CriOS/.test(agent)
        ? "Chrome"
        : agent.includes("Safari")
          ? "Safari"
          : "Browser";
  const system = /iPhone|iPad/.test(agent)
    ? "iOS"
    : agent.includes("Android")
      ? "Android"
      : agent.includes("Macintosh")
        ? "macOS"
        : agent.includes("Windows")
          ? "Windows"
          : agent.includes("Linux")
            ? "Linux"
            : undefined;
  return system ? browser + " on " + system : browser;
}
