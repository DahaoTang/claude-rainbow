#!/bin/bash
# Claude Rainbow installer
#
#   curl -fsSL __RAINBOW_SITE__/install.sh | bash
#
# Installs into ~/Library/Application Support/Claude Rainbow.noindex:
#   bin/    the claude-rainbow command and helpers
#   app/    the dashboard, which runs on this Mac at http://127.0.0.1:47390
#   icons/  seven coloured icons made from your Claude app's own icon
# and adds shortcuts to ~/Applications: Claude Rainbow (the dashboard),
# Claude Default (your usual Claude), and one per account.
#
# Run it again at any time to update. Accounts and sign-ins are kept.
# Needs macOS, Claude in /Applications, and Node.js 20.9 or newer.
#
# Not made or supported by Anthropic.

SITE="__RAINBOW_SITE__"
ROOT="$HOME/Library/Application Support/Claude Rainbow.noindex"
BUNDLE_NAME="claude-rainbow-mac.tar.gz"

say() { printf '%s\n' "$*"; }
fail() { printf 'Claude Rainbow: %s\n' "$*" >&2; exit 1; }

# Where this script lives, when it's run from a file rather than piped in.
HERE=""
if [ -n "${BASH_SOURCE[0]:-}" ] && [ -f "${BASH_SOURCE[0]}" ]; then
  HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
fi

[ "$(uname)" = Darwin ] || fail "this only works on a Mac."
[ -d /Applications/Claude.app ] || fail "install Claude in /Applications first (https://claude.ai/download)."

# ---- Node.js
find_node() {
  local c
  for c in "$(command -v node 2>/dev/null)" /opt/homebrew/bin/node /usr/local/bin/node \
           "$HOME/.homebrew/bin/node" "$HOME/.volta/bin/node" "$HOME"/.nvm/versions/node/*/bin/node \
           "$HOME"/.local/share/fnm/node-versions/*/installation/bin/node; do
    [ -n "$c" ] && [ -x "$c" ] && { echo "$c"; return 0; }
  done
  return 1
}
NODE=$(find_node) || fail "Node.js isn't installed. Install it (brew install node, or https://nodejs.org), then run this again."
NODE_VERSION=$("$NODE" -p 'process.versions.node' 2>/dev/null) || fail "couldn't run $NODE"
IFS=. read -r NODE_MAJOR NODE_MINOR _ <<< "$NODE_VERSION"
if [ "$NODE_MAJOR" -lt 20 ] || { [ "$NODE_MAJOR" -eq 20 ] && [ "$NODE_MINOR" -lt 9 ]; }; then
  fail "Node.js $NODE_VERSION is too old; 20.9 or newer is needed."
fi
say "Using Node.js $NODE_VERSION ($NODE)"

# ---- get the bundle
TMP=$(mktemp -d) || fail "couldn't make a temporary folder"
trap 'rm -rf "$TMP"' EXIT
if [ -n "$HERE" ] && [ -f "$HERE/$BUNDLE_NAME" ]; then
  cp "$HERE/$BUNDLE_NAME" "$TMP/bundle.tgz" || fail "couldn't read $HERE/$BUNDLE_NAME"
else
  case "$SITE" in http*) ;; *) fail "no bundle next to this script; use the install command from the website." ;; esac
  say "Downloading Claude Rainbow..."
  /usr/bin/curl -fL --progress-bar "$SITE/download/$BUNDLE_NAME" -o "$TMP/bundle.tgz" \
    || fail "download failed from $SITE"
fi
/usr/bin/tar -xzf "$TMP/bundle.tgz" -C "$TMP" || fail "the download is damaged; try again."
B="$TMP/claude-rainbow"
[ -f "$B/app/server.js" ] && [ -f "$B/mac/claude-rainbow" ] || fail "the download is incomplete; try again."

# ---- install files
say "Installing..."
[ -x "$ROOT/bin/claude-rainbow" ] && /bin/bash "$ROOT/bin/claude-rainbow" ui stop >/dev/null 2>&1
mkdir -p "$ROOT/bin" "$ROOT/icons" "$ROOT/engines" || fail "couldn't create $ROOT"
rm -rf "$ROOT/app.old" "$ROOT/bin.old"
[ -d "$ROOT/app" ] && mv "$ROOT/app" "$ROOT/app.old"
mv "$B/app" "$ROOT/app" || { [ -d "$ROOT/app.old" ] && mv "$ROOT/app.old" "$ROOT/app"; fail "couldn't install the dashboard"; }
rm -rf "$ROOT/app.old"
cp "$B/mac/claude-rainbow" "$B/mac/seticon.js" "$B/mac/make-icons.mjs" "$ROOT/bin/" || fail "couldn't install the command"
rm -rf "$ROOT/bin/node_modules" && cp -R "$B/mac/node_modules" "$ROOT/bin/node_modules" || fail "couldn't install helpers"
chmod +x "$ROOT/bin/claude-rainbow"
printf '%s\n' "$NODE" > "$ROOT/node-path"
[ -f "$B/VERSION" ] && cp "$B/VERSION" "$ROOT/VERSION"
[ -f "$B/LICENSE" ] && cp "$B/LICENSE" "$ROOT/LICENSE"

# ---- icons, made from the icon of the Claude app on this Mac
base_icon() { # out
  local out="$1" plist=/Applications/Claude.app/Contents/Info.plist file q
  if [ -n "$HERE" ] && [ -f "$HERE/base-icon.png" ]; then
    cp "$HERE/base-icon.png" "$out" && return 0
  fi
  file=$(/usr/libexec/PlistBuddy -c 'Print :CFBundleIconFile' "$plist" 2>/dev/null)
  if [ -n "$file" ]; then
    file="/Applications/Claude.app/Contents/Resources/${file%.icns}.icns"
    [ -f "$file" ] && /usr/bin/sips -s format png -Z 1024 "$file" --out "$out" >/dev/null 2>&1 && return 0
  fi
  q="$TMP/ql"; mkdir -p "$q"
  /usr/bin/qlmanage -t -s 1024 -o "$q" /Applications/Claude.app >/dev/null 2>&1
  [ -f "$q/Claude.app.png" ] && mv "$q/Claude.app.png" "$out" && return 0
  return 1
}
if [ ! -f "$ROOT/icons/blue.png" ] || [ ! -f "$ROOT/icons/rainbow.png" ] || [ "${RAINBOW_ICONS:-}" = 1 ]; then
  say "Making the colour icons..."
  if base_icon "$TMP/base.png"; then
    "$NODE" "$ROOT/bin/make-icons.mjs" "$TMP/base.png" "$ROOT/icons" || fail "couldn't make the icons"
  else
    "$NODE" "$ROOT/bin/make-icons.mjs" - "$ROOT/icons" || fail "couldn't make the icons"
  fi
fi

# ---- shortcuts, copies of Claude, and your existing accounts
/bin/bash "$ROOT/bin/claude-rainbow" install || fail "setup didn't finish; run this again to retry."

# The earlier one-account setup folder, and this setup folder, aren't needed now.
rm -rf "$HOME/Applications/Claude Personal Setup"
[ "$HERE" = "$HOME/Applications/Claude Rainbow Setup" ] && rm -rf "$HERE"

say ""
say "Claude Rainbow is installed. Opening the dashboard..."
/bin/bash "$ROOT/bin/claude-rainbow" ui || say "Open it any time from Applications > Claude Rainbow."
say "Open an account with Spotlight: Cmd+Space, then \"Claude Default\", \"Claude Personal\", ..."
