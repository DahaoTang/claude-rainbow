import { cliResponse, guard, runCli } from "@/lib/server/local";

/** Refresh every account's copy of Claude that is out of date. */
export async function POST(request: Request) {
  const refused = guard(request);
  if (refused) return refused;
  return cliResponse(await runCli(["sync"], 300_000));
}
