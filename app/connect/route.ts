import { COOKIE } from "@/lib/config";
import { guard } from "@/lib/server/local";

/**
 * `claude-rainbow ui` opens /connect?t=<token>. If the token matches the one
 * the server was started with, the browser gets it as a cookie and lands on
 * the dashboard. The cookie is HttpOnly and SameSite=Strict, so other sites
 * can neither read it nor make your browser send it.
 */
export async function GET(request: Request) {
  const refused = guard(request, { cookie: false });
  if (refused) return refused;
  const url = new URL(request.url);
  const sent = url.searchParams.get("t") ?? "";
  const token = process.env.RAINBOW_TOKEN ?? "";
  if (!token || sent !== token) {
    return new Response("This link has expired. Open Claude Rainbow from your Applications folder.", {
      status: 403,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }
  const host = request.headers.get("host");
  return new Response(null, {
    status: 303,
    headers: {
      location: `http://${host}/dashboard`,
      "set-cookie": `${COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Strict`,
      "cache-control": "no-store",
    },
  });
}
