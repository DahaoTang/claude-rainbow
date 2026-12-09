import { cliResponse, guard, runCli } from "@/lib/server/local";

const ID = /^[a-z0-9][a-z0-9-]{0,19}$/;
const ACTIONS = ["open", "quit", "sync", "reset"] as const;

/** Open, quit, sync or reset (clear the sign-in data of) one account. */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string; action: string }> },
) {
  const refused = guard(request);
  if (refused) return refused;
  const { id, action } = await params;
  if (!ID.test(id) || !(ACTIONS as readonly string[]).includes(action)) {
    return Response.json({ ok: false, stdout: "", stderr: "Unknown account or action." }, { status: 400 });
  }
  return cliResponse(await runCli([action, id], action === "quit" || action === "reset" ? 60_000 : 180_000));
}
