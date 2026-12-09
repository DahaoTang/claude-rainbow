import "server-only";

/**
 * The local manager stops itself after a quiet spell, so nothing keeps
 * running in the background once you close the dashboard. Opening
 * Claude Rainbow again starts it in a second.
 */
const IDLE_MS = 30 * 60 * 1000;

type Clock = { __rainbowSeen?: number; __rainbowWatch?: boolean };
const g = globalThis as unknown as Clock;

export function touch() {
  g.__rainbowSeen = Date.now();
}

export function startIdleWatch() {
  if (g.__rainbowWatch) return;
  g.__rainbowWatch = true;
  touch();
  const timer = setInterval(() => {
    if (Date.now() - (g.__rainbowSeen ?? 0) > IDLE_MS) {
      console.log("[claude-rainbow] idle for 30 minutes, stopping");
      process.exit(0);
    }
  }, 60 * 1000);
  timer.unref();
}
