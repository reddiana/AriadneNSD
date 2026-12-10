// The version check (ADR-0064, which replaces part of ADR-0063): every shell and each of the
// packages core · editor · fonts has its own version. The units are data, scripts/versions.json:
// the files that hold a unit's version, the source that ends up in its build (scope), the units it
// bundles (`bundles`: ids of other units, none for a package), and whether a push or a Release
// deploys it.
//
// Run in src/ (`pnpm versions`):
//   node scripts/versions.mjs                  the version files agree; which units need a bump
//   node scripts/versions.mjs --strict         the same, and a missing bump fails (CI, push to main)
//   node scripts/versions.mjs --release <tag>  the tag of a Release fits its unit (the Release workflow)
//
// A unit that a push deploys (core, editor, fonts, web, skill) needs a bump when a file of its
// scope, or the version of a unit it bundles, changed after the commit that set the unit's current
// version. A package rises only for its own source: editor does not rise because core did. The base is found in the history of the unit's first version file, not from tags.
// A missing bump is a warning by default and fails with --strict: feature branches of parallel
// work change code without a bump, and the bumps are made when main is pushed. Version files
// that disagree always fail.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { globToRegExp } from './co-change.mjs';

const src = join(dirname(fileURLToPath(import.meta.url)), '..');
const repo = join(src, '..');
const configFile = join(src, 'scripts/versions.json');

/** The configuration of scripts/versions.json. */
export function loadConfig(file = configFile) {
  return JSON.parse(readFileSync(file, 'utf8'));
}

const semver = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

/** `x.y.z` as numbers, or null. */
export function parseVersion(text) {
  const match = typeof text === 'string' ? semver.exec(text) : null;
  return match === null ? null : [Number(match[1]), Number(match[2]), Number(match[3])];
}

/** Negative when a is lower than b, 0 when equal, positive when higher. Both are `x.y.z`. */
export function compareVersions(a, b) {
  const left = parseVersion(a);
  const right = parseVersion(b);
  if (left === null || right === null) throw new Error(`not x.y.z: ${String(a)} ${String(b)}`);
  return left[0] - right[0] || left[1] - right[1] || left[2] - right[2];
}

/** The `version` of a JSON text, or null when it is not JSON or has none. */
function versionOfJson(text) {
  if (text === null) return null;
  try {
    const value = JSON.parse(text).version;
    return typeof value === 'string' ? value : null;
  } catch {
    return null;
  }
}

/** The keys of a JSON object text, or null when it is absent or not JSON. */
function jsonKeys(text) {
  try {
    return text === null ? null : Object.keys(JSON.parse(text));
  } catch {
    return null;
  }
}

/**
 * What the checks read from the repository. `readWorking(path)` is the file in the working tree
 * (null when absent), `fileLog(path)` the commits that changed it, newest first,
 * `showAt(commit, path)` the file at a commit (null when absent), `changedSince(commit)` the paths
 * that differ between the commit and the working tree (untracked files included), and
 * `tagsMerged(ref)` the tags that are ancestors of the ref (a tag or HEAD).
 */
export function gitIo(root) {
  const git = (...args) =>
    execFileSync('git', ['-c', 'core.quotepath=off', ...args], {
      cwd: root,
      encoding: 'utf8',
      maxBuffer: 256 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'ignore'],
    });
  const lines = (text) => text.split('\n').filter((line) => line !== '');
  return {
    readWorking: (path) =>
      existsSync(join(root, path)) ? readFileSync(join(root, path), 'utf8') : null,
    fileLog: (path) => {
      try {
        return lines(git('log', '--format=%H', '--', path));
      } catch {
        return [];
      }
    },
    showAt: (commit, path) => {
      try {
        return git('show', `${commit}:${path}`);
      } catch {
        return null;
      }
    },
    changedSince: (commit) => {
      const tracked = git('diff', '--name-only', '-z', commit).split('\0');
      const untracked = git('ls-files', '--others', '--exclude-standard', '-z').split('\0');
      return [...new Set([...tracked, ...untracked].filter((path) => path !== ''))];
    },
    tagsMerged: (ref) => {
      try {
        return lines(git('tag', '--merged', ref));
      } catch {
        return lines(git('tag', '--merged', 'HEAD'));
      }
    },
  };
}

/** The version a unit's files hold in the working tree, and what is wrong with them. */
export function readUnit(unit, io) {
  const problems = [];
  const found = [];
  for (const path of unit.versionFiles) {
    const text = io.readWorking(path);
    const version = versionOfJson(text);
    if (text === null) problems.push(`${unit.id}: ${path} does not exist`);
    else if (parseVersion(version) === null)
      problems.push(`${unit.id}: ${path} has no x.y.z version (${String(version)})`);
    else found.push({ path, version });
  }
  const version = found.length > 0 ? found[0].version : null;
  for (const { path, version: other } of found) {
    if (other !== version) {
      problems.push(`${unit.id}: ${path} is ${other}, but ${found[0].path} is ${String(version)}`);
    }
  }
  for (const path of unit.versionKeyFiles ?? []) {
    const text = io.readWorking(path);
    const keys = jsonKeys(text);
    if (keys === null) problems.push(`${unit.id}: ${path} does not exist or is not JSON`);
    else if (version !== null && !keys.includes(version))
      problems.push(`${unit.id}: ${path} has no key for ${version}`);
  }
  return { version, problems };
}

/** The version problems of every unit: files that disagree or are missing, bundles of no unit. */
export function consistencyProblems(config, io) {
  const ids = config.units.map((unit) => unit.id);
  return config.units.flatMap((unit) => [
    ...readUnit(unit, io).problems,
    ...(unit.bundles ?? [])
      .filter((id) => !ids.includes(id))
      .map((id) => `${unit.id}: bundles ${id}, but no unit has that id`),
  ]);
}

const matchesAny = (path, globs) => globs.some((glob) => globToRegExp(glob).test(path));

/** Whether a changed path is source that ends up in the unit's build. */
export function inScope(path, unit, config) {
  return (
    matchesAny(path, unit.scope) &&
    !matchesAny(path, config.exclude ?? []) &&
    !unit.versionFiles.includes(path) &&
    !(unit.versionKeyFiles ?? []).includes(path)
  );
}

/**
 * The commit that set the unit's current version in its first version file: the oldest commit of
 * the unbroken run, back from the newest, in which the file holds that version. `pending` is true
 * when the working tree holds a version that no commit has (the bump is not committed yet).
 */
export function findBase(unit, version, io) {
  const path = unit.versionFiles[0];
  const commits = io.fileLog(path);
  if (commits.length === 0) return { base: null, pending: false };
  if (versionOfJson(io.showAt(commits[0], path)) !== version) {
    return { base: null, pending: true };
  }
  let base = commits[0];
  for (const commit of commits.slice(1)) {
    if (versionOfJson(io.showAt(commit, path)) !== version) break;
    base = commit;
  }
  return { base, pending: false };
}

/**
 * The units that need a bump: a unit that a push deploys, whose version is the same as at its base
 * and which has a file of its scope changed since, or bundles a unit whose version changed since
 * (`bundleChanges`: `{ unit, from, to }` for each such unit).
 */
export function bumpReports(config, io) {
  const reports = [];
  for (const unit of config.units) {
    if (unit.deploy !== 'push') continue;
    const { version, problems } = readUnit(unit, io);
    if (version === null || problems.length > 0) continue;
    const { base, pending } = findBase(unit, version, io);
    if (base === null || pending) continue;
    const files = io
      .changedSince(base)
      .filter((path) => inScope(path, unit, config))
      .sort();
    const bundleChanges = [];
    for (const id of unit.bundles ?? []) {
      const bundled = config.units.find((other) => other.id === id);
      if (bundled === undefined) continue;
      const now = readUnit(bundled, io).version;
      const before = versionOfJson(io.showAt(base, bundled.versionFiles[0]));
      if (now !== null && before !== null && before !== now) {
        bundleChanges.push({ unit: id, from: before, to: now });
      }
    }
    if (files.length > 0 || bundleChanges.length > 0) {
      reports.push({ unit: unit.id, version, base, files, bundleChanges });
    }
  }
  return reports;
}

/** One report as lines of text. */
export function describeBump(report) {
  const shown = report.files.slice(0, 8).join(', ');
  const more = report.files.length > 8 ? ` (+${String(report.files.length - 8)} more)` : '';
  const lines = [
    `${report.unit} ${report.version}: needs a bump (the version was set in ${report.base.slice(0, 7)})`,
  ];
  if (report.files.length > 0) {
    lines.push(`  ${String(report.files.length)} file(s) of its scope changed: ${shown}${more}`);
  }
  for (const change of report.bundleChanges) {
    lines.push(`  ${change.unit} changed ${change.from} → ${change.to}`);
  }
  return lines.join('\n');
}

/** The unit a Release tag belongs to, from the shape of the tag: `v1.2.3`, `skill-v1.2.3`, `1.2.3`. */
export function resolveTag(config, tag) {
  for (const unit of config.units) {
    if (typeof unit.tagPrefix !== 'string') continue;
    if (tag.startsWith(unit.tagPrefix) && parseVersion(tag.slice(unit.tagPrefix.length)) !== null) {
      return { unit, version: tag.slice(unit.tagPrefix.length) };
    }
  }
  const prefix = /^(.*)\d+\.\d+\.\d+$/.exec(tag);
  if (prefix === null) return { error: `${tag} is not a version tag (x.y.z with a prefix)` };
  return { error: `no unit has the tag prefix "${prefix[1]}" (scripts/versions.json)` };
}

/**
 * What is wrong with a Release tag: no unit, a version that differs from the unit's files, or an
 * earlier tag of the unit (one that is an ancestor of the tag) that is not lower.
 */
export function releaseProblems(config, tag, io) {
  const resolved = resolveTag(config, tag);
  if ('error' in resolved) return [resolved.error];
  const { unit, version } = resolved;
  const read = readUnit(unit, io);
  const problems = [...read.problems];
  if (read.version !== null && read.version !== version) {
    problems.push(`${tag}: the version of ${unit.id} is ${read.version}, the tag says ${version}`);
  }
  for (const other of io.tagsMerged(tag)) {
    if (other === tag) continue;
    const earlier = resolveTag(config, other);
    if ('error' in earlier || earlier.unit.id !== unit.id) continue;
    if (compareVersions(version, earlier.version) <= 0) {
      problems.push(`${tag}: not higher than the earlier tag ${other}`);
    }
  }
  return problems;
}

function main() {
  const config = loadConfig();
  const io = gitIo(repo);
  const args = process.argv.slice(2);

  const releaseAt = args.indexOf('--release');
  if (releaseAt !== -1) {
    const tag = args[releaseAt + 1];
    if (tag === undefined) {
      console.error('Usage: node scripts/versions.mjs --release <tag>');
      process.exit(1);
    }
    const problems = releaseProblems(config, tag, io);
    if (problems.length > 0) {
      console.error(problems.join('\n'));
      process.exit(1);
    }
    console.log(`versions: ${tag} fits its unit.`);
    return;
  }

  const problems = consistencyProblems(config, io);
  if (problems.length > 0) {
    console.error(problems.join('\n'));
    process.exit(1);
  }
  for (const unit of config.units) {
    console.log(`${unit.id} ${String(readUnit(unit, io).version)}`);
  }
  const reports = bumpReports(config, io);
  for (const report of reports) {
    const text = describeBump(report);
    if (args.includes('--strict')) console.error(text);
    else console.log(`warning: ${text}`);
  }
  if (reports.length === 0) {
    console.log('versions: every unit that a push deploys is up to date.');
  } else if (args.includes('--strict')) {
    console.error(
      `versions: ${String(reports.length)} unit(s) need a bump: ${reports.map((r) => r.unit).join(', ')}.`,
    );
    process.exit(1);
  } else {
    console.log(
      `versions: ${String(reports.length)} unit(s) need a bump before main is pushed (pnpm versions --strict fails on it).`,
    );
  }
}

const isMain =
  process.argv[1] !== undefined &&
  resolve(fileURLToPath(import.meta.url)).toLowerCase() === resolve(process.argv[1]).toLowerCase();
if (isMain) {
  main();
}
