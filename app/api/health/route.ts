import { createHash } from "node:crypto";

import { guard } from "@/lib/server/local";

/**
 * Lets `claude-rainbow ui` check whether the manager is running, and whether
 * it's the one its saved session key belongs to (by a short fingerprint of
 * the key, never the key itself).
 */
export async function GET(request: Request) {
  const refused = guard(request, { cookie: false });
  if (refused) return refused;
  const token = process.env.RAINBOW_TOKEN ?? "";
  const session = createHash("sha256").update(token).digest("hex").slice(0, 16);
  return Response.json({ ok: true, app: "claude-rainbow", session });
}
