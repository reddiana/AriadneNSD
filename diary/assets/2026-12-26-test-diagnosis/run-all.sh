#!/bin/sh
# Runs the whole check from this folder (about 65 minutes with three shards on the maintainer's PC).
cd "$(dirname "$0")" || exit 1
: "${MUT_WORK:=${TMPDIR:-/tmp}/ariadne-mutation}"
command -v cygpath >/dev/null && MUT_WORK=$(cygpath -m "$MUT_WORK")
export MUT_WORK SKIP_TIMING=1
here=$(pwd -W 2>/dev/null || pwd)
# A cached transform or an old result would hide mutants: always start clean.
rm -rf "$MUT_WORK" && mkdir -p "$MUT_WORK"
node gen.mjs
for pkg in packages/editor apps/web; do
  (cd "../../../src/$pkg" && HITS=1 PKG=$pkg SHARD=h pnpm exec vitest run --config "$here/hits-config.mjs") | grep -E "Test Files|Tests "
done
for shard in 0 1 2; do SHARD=$shard OF=3 node run.mjs >"$MUT_WORK/run-$shard.log" 2>&1 & done
wait
node sum.mjs
