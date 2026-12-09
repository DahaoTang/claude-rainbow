import { cliResponse, guard, runCli } from "@/lib/server/local";

const ID = /^[a-z0-9][a-z0-9-]{0,19}$/;

/** Remove an account. Its files go to the Trash; ?keepData=1 keeps its sign-in folder. */
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const refused = guard(request);
  if (refused) return refused;
  const { id } = await params;
  if (!ID.test(id) || id === "default") {
    return Response.json({ ok: false, stdout: "", stderr: "That account can't be removed." }, { status: 400 });
  }
  const keep = new URL(request.url).searchParams.get("keepData") === "1";
  return cliResponse(await runCli(["remove", id, ...(keep ? ["--keep-data"] : [])], 60_000));
}
