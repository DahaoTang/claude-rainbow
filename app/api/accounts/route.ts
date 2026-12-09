import { isColor, NAME_PATTERN } from "@/lib/palette";
import { cliResponse, guard, runCli } from "@/lib/server/local";

/** Add an account: { name, color }. */
export async function POST(request: Request) {
  const refused = guard(request);
  if (refused) return refused;
  const body = (await request.json().catch(() => ({}))) as { name?: unknown; color?: unknown };
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const color = typeof body.color === "string" ? body.color : "";
  if (!NAME_PATTERN.test(name)) {
    return Response.json({ ok: false, stdout: "", stderr: "Use letters, numbers, spaces or hyphens, up to 20 characters." }, { status: 400 });
  }
  if (!isColor(color)) {
    return Response.json({ ok: false, stdout: "", stderr: "Unknown colour." }, { status: 400 });
  }
  return cliResponse(await runCli(["add", name, color]));
}
