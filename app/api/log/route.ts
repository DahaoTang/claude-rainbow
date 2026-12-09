import { readFile } from "node:fs/promises";
import path from "node:path";

import { guard, ROOT } from "@/lib/server/local";

/** The last lines of rainbow.log, newest last. */
export async function GET(request: Request) {
  const refused = guard(request);
  if (refused) return refused;
  const text = await readFile(path.join(ROOT, "rainbow.log"), "utf8").catch(() => "");
  const lines = text.split("\n").filter(Boolean).slice(-40);
  return Response.json({ lines }, { headers: { "cache-control": "no-store" } });
}
