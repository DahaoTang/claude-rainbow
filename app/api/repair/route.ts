import { cliResponse, guard, runCli } from "@/lib/server/local";

/** Rebuild every shortcut, copy and icon. */
export async function POST(request: Request) {
  const refused = guard(request);
  if (refused) return refused;
  return cliResponse(await runCli(["install"], 300_000));
}
