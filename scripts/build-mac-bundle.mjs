// Builds the copy of Claude Rainbow that runs on a Mac and packs it, with the
// claude-rainbow command and its helpers, into public/download/, where the
// installer downloads it from. `npm run build` runs this before the normal
// Next.js build, so every Vercel deployment serves a matching bundle.

import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, ".next-mac");
const stage = path.join(root, "build", "claude-rainbow");
const outDir = path.join(root, "public", "download");
const version = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8")).version;

// The Mac bundle is a plain standalone build: hide Vercel's build settings
// from it so they only shape the website build that follows.
const plainEnv = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("VERCEL")));
const run = (cmd, args, env = {}) =>
  execFileSync(cmd, args, { cwd: root, stdio: "inherit", env: { ...plainEnv, ...env } });

console.log("▸ Building the Mac bundle");
rmSync(dist, { recursive: true, force: true });
rmSync(path.join(root, "build"), { recursive: true, force: true });
// The bundle must not contain an old bundle.
rmSync(outDir, { recursive: true, force: true });

run(process.execPath, [path.join(root, "node_modules", "next", "dist", "bin", "next"), "build"], {
  RAINBOW_BUNDLE: "1",
  NEXT_PUBLIC_RAINBOW_LOCAL: "1",
});

const standalone = path.join(dist, "standalone");
if (!existsSync(path.join(standalone, "server.js"))) {
  throw new Error("standalone build is missing server.js");
}

const app = path.join(stage, "app");
mkdirSync(stage, { recursive: true });
cpSync(standalone, app, { recursive: true, verbatimSymlinks: true });
cpSync(path.join(dist, "static"), path.join(app, ".next-mac", "static"), { recursive: true });
if (existsSync(path.join(root, "public"))) {
  cpSync(path.join(root, "public"), path.join(app, "public"), { recursive: true });
}
// Nothing secret goes in, but drop any .env the build copied anyway.
for (const f of [".env", ".env.production"]) rmSync(path.join(app, f), { force: true });

const mac = path.join(stage, "mac");
mkdirSync(mac, { recursive: true });
for (const f of ["claude-rainbow", "seticon.js", "make-icons.mjs", "install.sh"]) {
  cpSync(path.join(root, "mac", f), path.join(mac, f));
}
cpSync(path.join(root, "node_modules", "pngjs"), path.join(mac, "node_modules", "pngjs"), { recursive: true });
writeFileSync(path.join(stage, "VERSION"), `${version}\n`);
// The MIT License asks for its notice to go with every copy.
cpSync(path.join(root, "LICENSE"), path.join(stage, "LICENSE"));

mkdirSync(outDir, { recursive: true });
run("tar", ["-czf", path.join(outDir, "claude-rainbow-mac.tar.gz"), "-C", path.join(root, "build"), "claude-rainbow"], {
  COPYFILE_DISABLE: "1",
});
writeFileSync(path.join(outDir, "VERSION"), `${version}\n`);
console.log("▸ Mac bundle ready: public/download/claude-rainbow-mac.tar.gz");
