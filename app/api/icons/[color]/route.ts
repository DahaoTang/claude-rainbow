import { readFile } from "node:fs/promises";
import path from "node:path";

import { isColor } from "@/lib/palette";
import { guard, ROOT } from "@/lib/server/local";

/** The coloured icons made on your Mac at install time. */
export async function GET(request: Request, { params }: { params: Promise<{ color: string }> }) {
  const refused = guard(request);
  if (refused) return refused;
  const { color } = await params;
  const name = color.replace(/\.png$/, "");
  if (!isColor(name) && name !== "rainbow") return new Response("Not found", { status: 404 });
  try {
    const png = await readFile(path.join(ROOT, "icons", `${name}.png`));
    return new Response(new Uint8Array(png), {
      headers: { "content-type": "image/png", "cache-control": "private, max-age=300" },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
