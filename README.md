# Claude Rainbow

Run up to seven Claude accounts side by side on a Mac, each with its own
copy of the Claude desktop app, its own sign-in and its own colour in the Dock.

Developed by [Dahao Tang](https://dahaotang.com/). The write-up of how it
works and how it was built is [on my blog](https://dahaotang.com/claude-rainbow/).
Not made or supported by Anthropic; see [Credits and legal](#credits-and-legal).

## How it's put together

One Next.js app (App Router, Tailwind, shadcn/ui) that runs in two places:

| Where | What it is | Built with |
| --- | --- | --- |
| Vercel | Landing page, `/install.sh`, the Mac bundle download, a demo dashboard | `next build` |
| Your Mac | The real dashboard at `http://127.0.0.1:47390`, managing accounts | `RAINBOW_BUNDLE=1 NEXT_PUBLIC_RAINBOW_LOCAL=1`, standalone output |

`npm run build` does both: `scripts/build-mac-bundle.mjs` builds the Mac copy
into `.next-mac/` and packs it with the `mac/` scripts into
`public/download/claude-rainbow-mac.tar.gz`, then the normal build runs. Every
Vercel deployment therefore serves an installer and bundle that match.

Management is **local only**. Nothing about your accounts reaches the website,
and the website's API routes return 404.

### On the Mac

Everything lives in `~/Library/Application Support/Claude Rainbow.noindex/`
(`.noindex` keeps the copies of Claude out of Spotlight):

```
bin/claude-rainbow   the command that does the work (bash)
bin/seticon.js       sets Finder/Dock icons (JXA)
bin/make-icons.mjs   recolours your Claude app's own icon into seven colours
app/                 the dashboard (Next.js standalone server)
icons/               red … violet + rainbow.png
engines/<id>/        each account's copy of Claude (an APFS clone)
profiles.tsv         id, name, colour, sign-in folder
```

Shortcuts in `~/Applications`: **Claude Rainbow** (opens the dashboard),
**Claude Default** (the normal app, shown as "Claude") and **Claude &lt;Name&gt;** per account.

Each account other than the default one runs from its own clone of `/Applications/Claude.app`
with `--user-data-dir` pointing at `~/Library/Application Support/Claude-<Name>`.
Opening an account refreshes its clone first if Claude has updated, and puts its
icon back if an update removed it.

### The command

```
claude-rainbow status [--json]
claude-rainbow add <Name> <colour>        # red orange yellow green blue indigo violet
claude-rainbow open|quit|sync <id>
claude-rainbow reset <id>                 # clear sign-in data (folder to the Trash)
claude-rainbow remove <id> [--keep-data]  # files go to the Trash
claude-rainbow sync [--icons]
claude-rainbow install                    # rebuild shortcuts, copies and icons
claude-rainbow ui [stop]                  # open or stop the dashboard
```

### Local dashboard security

- Listens on 127.0.0.1 only; requests for any other `Host` are refused
  (stops DNS rebinding).
- `claude-rainbow ui` starts the server with a random session key and opens
  `/connect?t=<key>`, which swaps it for an `HttpOnly; SameSite=Strict` cookie.
- Every API call needs that cookie; changes also need the `x-rainbow: 1`
  header and a same-origin `Origin`, so other websites can't drive it.
- Commands run with `execFile` (no shell), and names, ids and colours are
  validated on both sides.
- The server stops itself after 30 minutes without use.

## Development

```bash
npm install
npm run dev          # demo dashboard + landing page
npm run build        # Mac bundle + website
npm run build:mac    # just the Mac bundle
```

## Deploying

Import the repo on Vercel with the defaults (framework: Next.js, build
command: `npm run build`). No environment variables are needed.

## Installing

```bash
curl -fsSL https://<your-deployment>/install.sh | bash
```

Needs macOS, Claude in `/Applications` and Node.js 20.9 or newer. Run it
again to update; accounts and sign-ins are kept.

## Credits and legal

Developed by [Dahao Tang](https://dahaotang.com/). © 2026 Dahao Tang.
Released under the [MIT License](LICENSE): you may use, copy, change and
share it, as long as the copyright and licence notice stay with it. The
components in `components/ui` come from [shadcn/ui](https://ui.shadcn.com/),
also MIT-licensed.

Claude Rainbow is an independent project. It is not affiliated with, endorsed
by or sponsored by Anthropic. "Claude" is a trademark of Anthropic, PBC.

The coloured app icons are made on your own Mac, at install time, from the
icon of the Claude app you already have. They are not part of this repo or the
website, and the website's own artwork (the rainbow mark) is original.

The software is provided "as is", without warranty of any kind. It copies the
Claude app, can move sign-in folders to the Trash when you ask it to, and a
Claude update could change how it behaves: use it at your own risk.

The website has no analytics and sets no tracking cookies. The dashboard on
your Mac listens on 127.0.0.1 only and sends nothing anywhere.
