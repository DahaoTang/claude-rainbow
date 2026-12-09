/**
 * The same code runs in two places:
 * - on Vercel: the public site (landing page, installer, demo dashboard)
 * - on your Mac: the local manager, built with NEXT_PUBLIC_RAINBOW_LOCAL=1
 *   and served on 127.0.0.1 only.
 */
export const IS_LOCAL = process.env.NEXT_PUBLIC_RAINBOW_LOCAL === "1";

/** Port the local manager listens on (127.0.0.1 only). */
export const LOCAL_PORT = 47390;

export const COOKIE = "rainbow";
