import { guard } from "@/lib/server/local";

/** Stops the local manager. Opening Claude Rainbow starts it again. */
export async function POST(request: Request) {
  const refused = guard(request);
  if (refused) return refused;
  setTimeout(() => process.exit(0), 300).unref();
  return Response.json({ ok: true });
}
