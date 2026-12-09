import type { ColorId } from "./palette";

/** One account, as `claude-rainbow status --json` reports it. */
export type Account = {
  id: string;
  name: string;
  color: ColorId;
  dataDir: string;
  builtin: boolean;
  running: boolean;
  pid: number | null;
  enginePath: string;
  engineVersion: string;
  needsSync: boolean;
  hasIcon: boolean;
  shortcut: string;
  hasShortcut: boolean;
};

export type Status = {
  mainVersion: string;
  mainPath: string;
  root: string;
  profiles: Account[];
  free: ColorId[];
};

export type CliResult = {
  ok: boolean;
  stdout: string;
  stderr: string;
};
