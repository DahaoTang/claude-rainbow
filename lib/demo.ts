import type { Status } from "./types";

/** Example accounts shown on the public site, where nothing touches a Mac. */
export const DEMO_STATUS: Status = {
  mainVersion: "18.35363.2",
  mainPath: "/Applications/Claude.app",
  root: "~/Library/Application Support/Claude Rainbow.noindex",
  profiles: [
    {
      id: "default", name: "Claude", color: "orange", builtin: true, running: true, pid: 812,
      dataDir: "~/Library/Application Support/Claude", enginePath: "/Applications/Claude.app",
      engineVersion: "18.35363.2", needsSync: false, hasIcon: true,
      shortcut: "~/Applications/Claude Default.app", hasShortcut: true,
    },
    {
      id: "personal", name: "Personal", color: "blue", builtin: false, running: true, pid: 1204,
      dataDir: "~/Library/Application Support/Claude-Personal",
      enginePath: "…/engines/personal/Claude.app", engineVersion: "18.35363.2", needsSync: false,
      hasIcon: true, shortcut: "~/Applications/Claude Personal.app", hasShortcut: true,
    },
    {
      id: "lab", name: "Lab", color: "green", builtin: false, running: false, pid: null,
      dataDir: "~/Library/Application Support/Claude-Lab",
      enginePath: "…/engines/lab/Claude.app", engineVersion: "18.35300.1", needsSync: true,
      hasIcon: true, shortcut: "~/Applications/Claude Lab.app", hasShortcut: true,
    },
  ],
  free: ["red", "yellow", "indigo", "violet"],
};
