import { readFile } from "node:fs/promises";
import path from "node:path";

/**
 * Serves the installer for `curl -fsSL <site>/install.sh | bash`, with this
 * site's address filled in so it downloads the matching bundle.
 */
export async function GET(request: Request) {
  const origin = new URL(request.url).origin;
  const script = await readFile(path.join(process.cwd(), "mac", "install.sh"), "utf8");
  return new Response(script.replaceAll("__RAINBOW_SITE__", origin), {
    headers: {
      "content-type": "text/x-shellscript; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
