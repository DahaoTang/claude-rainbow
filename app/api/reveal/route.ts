import { execFile } from "node:child_process";
import { homedir } from "node:os";
import path from "node:path";

import { guard } from "@/lib/server/local";

/** Shows an account's shortcut or sign-in folder in Finder. */
export async function POST(request: Request) {
  const refused = guard(request);
  if (refused) return refused;
  const body = (await request.json().catch(() => ({}))) as { path?: unknown };
  const target = typeof body.path === "string" ? path.resolve(body.path) : "";
  const home = homedir();
  const allowed = [path.join(home, "Applications"), path.join(home, "Library", "Application Support")];
  if (!allowed.some((dir) => target.startsWith(dir + path.sep))) {
    return Response.json({ ok: false, stderr: "Can only show Claude Rainbow's own files." }, { status: 400 });
  }
  await new Promise<void>((resolve) => execFile("/usr/bin/open", ["-R", target], () => resolve()));
  return Response.json({ ok: true });
}
