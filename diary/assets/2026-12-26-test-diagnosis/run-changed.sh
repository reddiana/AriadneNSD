#!/bin/sh
# Runs only the mutants worth a new run after the code changed (see carry.mjs). Set OLD (work folder of the
# earlier run), BASE (its commit) and, to look only at some files, ONLY (a regular expression).
cd "$(dirname "$0")" || exit 1
: "${MUT_WORK:?a new work folder, not OLD}" "${OLD:?}" "${BASE:?}"
export MUT_WORK OLD BASE ONLY SKIP_TIMING=1
here=$(pwd -W 2>/dev/null || pwd)
rm -rf "$MUT_WORK" && mkdir -p "$MUT_WORK"
node gen.mjs | tail -1
node carry.mjs || exit 1
for pkg in packages/editor apps/web; do
  (cd "../../../src/$pkg" && HITS=1 PKG=$pkg SHARD=h pnpm exec vitest run --config "$here/hits-config.mjs") | grep -E "Test Files|Tests "
done
for shard in 0 1 2; do SHARD=$shard OF=3 node run.mjs >"$MUT_WORK/run-$shard.log" 2>&1 & done
wait
node sum.mjs
