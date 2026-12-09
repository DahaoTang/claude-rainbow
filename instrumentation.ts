export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.NEXT_PUBLIC_RAINBOW_LOCAL === "1") {
    const { startIdleWatch } = await import("./lib/server/idle");
    startIdleWatch();
  }
}
