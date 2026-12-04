#!/usr/bin/env bash
# SessionStart hook (.claude/settings.json). Prepares a Claude Code cloud session (DR-0026).
# On the maintainer's PC (CLAUDE_CODE_REMOTE is not "true") it exits at once and does nothing.
#
# In a cloud session (Ubuntu VM, Node 22 by default) it makes the repo's hooks and checks work:
#   1. `python` for the doc-check hook (the VM has only `python3`)
#   2. Node 24 (src/package.json engines: node >=24) through `n`, when the VM's Node is older
#   3. pnpm from src/package.json packageManager (corepack), then `pnpm install --frozen-lockfile`
#   4. Playwright's Chromium for `pnpm e2e`, the same command as .github/workflows/ci.yml
# Each step prints one line; a failed step says what to do and the script still exits 0,
# so the session starts and Claude sees the message.
[ "$CLAUDE_CODE_REMOTE" = "true" ] || exit 0

say() { echo "[cloud-session-start] $*"; }
root="${CLAUDE_PROJECT_DIR:-$(pwd)}"

if ! command -v python >/dev/null 2>&1 && command -v python3 >/dev/null 2>&1; then
  ln -sf "$(command -v python3)" /usr/local/bin/python 2>/dev/null \
    && say "python -> python3" \
    || say "could not link python to python3: the doc-check hook will fail until it exists"
fi

major=$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)
if [ "$major" -lt 24 ]; then
  if npm install -g n >/dev/null 2>&1 && n 24 >/dev/null 2>&1; then
    hash -r
    say "node $(node -v) (was $major)"
  else
    say "node is $major but src needs >=24, and installing it with n failed (network allowlist for nodejs.org?)"
  fi
fi

cd "$root/src" || { say "no src/ folder"; exit 0; }
corepack enable >/dev/null 2>&1 || true
if pnpm install --frozen-lockfile >/tmp/pnpm-install.log 2>&1; then
  say "pnpm install done (pnpm $(pnpm -v))"
else
  say "pnpm install failed, last lines:"; tail -n 5 /tmp/pnpm-install.log
  exit 0
fi

if pnpm --filter @ariadne-nsd/web exec playwright install --with-deps chromium >/tmp/playwright-install.log 2>&1; then
  say "playwright chromium installed"
else
  say "playwright install failed, last lines:"; tail -n 5 /tmp/playwright-install.log
fi
exit 0
