import { guard, runCli } from "@/lib/server/local";

export async function GET(request: Request) {
  const refused = guard(request);
  if (refused) return refused;
  const result = await runCli(["status", "--json"], 20_000);
  if (!result.ok) return Response.json(result, { status: 500 });
  try {
    return Response.json(JSON.parse(result.stdout), { headers: { "cache-control": "no-store" } });
  } catch {
    return Response.json(
      { ok: false, stdout: result.stdout.slice(0, 2000), stderr: "the account list came back garbled" },
      { status: 500 },
    );
  }
}
