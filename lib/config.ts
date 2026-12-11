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

/** The version this copy was built from (package.json). */
export const VERSION = process.env.RAINBOW_VERSION ?? "dev";

export const AUTHOR = { name: "Dahao Tang", url: "https://dahaotang.com/" };

/** The write-up of how Claude Rainbow works and how it was built. */
export const WRITEUP_URL = "https://dahaotang.com/claude-rainbow/";

/** The source code, and the MIT License it's released under. */
export const REPO_URL = "https://github.com/DahaoTang/claude-rainbow";
export const LICENSE_URL = `${REPO_URL}/blob/main/LICENSE`;
