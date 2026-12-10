// Tests of the version check (scripts/versions.mjs, ADR-0064): the consistency of a unit's version
// files, the bump check against the history of temporary git repositories, and the tag check of
// a Release. Run in src/: `node --test scripts/versions.test.mjs`. The real history is not read.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  bumpReports,
  compareVersions,
  consistencyProblems,
  describeBump,
  findBase,
  gitIo,
  inScope,
  loadConfig,
  parseVersion,
  readUnit,
  releaseProblems,
  resolveTag,
} from './versions.mjs';

const config = {
  exclude: ['**/*.test.*', '**/e2e/**'],
  units: [
    {
      id: 'core',
      versionFiles: ['core/package.json'],
      scope: ['core/src/**'],
      deploy: 'push',
      tagPrefix: null,
    },
    {
      id: 'editor',
      versionFiles: ['editor/package.json'],
      scope: ['editor/src/**'],
      deploy: 'push',
      tagPrefix: null,
    },
    {
      id: 'web',
      versionFiles: ['web/package.json'],
      scope: ['web/src/**', 'web/index.html'],
      bundles: ['core', 'editor'],
      deploy: 'push',
      tagPrefix: 'v',
    },
    {
      id: 'skill',
      versionFiles: ['skill/package.json', 'skill/plugin.json'],
      scope: ['skill/src/**', 'web/src/share.ts'],
      bundles: ['core'],
      deploy: 'push',
      tagPrefix: 'skill-v',
    },
    {
      id: 'obsidian',
      versionFiles: ['obsidian/package.json', 'manifest.json'],
      versionKeyFiles: ['versions.json'],
      scope: ['obsidian/src/**'],
      bundles: ['core', 'editor'],
      deploy: 'release',
      tagPrefix: '',
    },
  ],
};

const roots = [];
after(() => {
  for (const root of roots) rmSync(root, { recursive: true, force: true });
});

/** A temporary git repository with helpers to write files, commit and tag. */
function repository() {
  const root = mkdtempSync(join(tmpdir(), 'versions-test-'));
  roots.push(root);
  const git = (...args) =>
    execFileSync(
      'git',
      ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', ...args],
      { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
    );
  git('init', '-q');
  const repo = {
    root,
    io: gitIo(root),
    write(path, text) {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), text);
    },
    version(path, version) {
      repo.write(path, `${JSON.stringify({ name: path, version })}\n`);
    },
    commit(message) {
      git('add', '-A');
      git('commit', '-q', '-m', message);
      return git('rev-parse', 'HEAD').trim();
    },
    tag: (name) => git('tag', name),
  };
  return repo;
}

/** A repository where every unit starts at its first version. */
function started() {
  const repo = repository();
  repo.version('core/package.json', '0.9.0');
  repo.version('editor/package.json', '0.9.0');
  repo.version('web/package.json', '0.9.0');
  repo.version('skill/package.json', '0.9.0');
  repo.version('skill/plugin.json', '0.9.0');
  repo.version('obsidian/package.json', '0.1.0');
  repo.version('manifest.json', '0.1.0');
  repo.write('versions.json', '{"0.1.0":"1.8.7"}\n');
  repo.write('core/src/a.ts', 'a');
  repo.write('web/src/main.ts', 'a');
  repo.write('web/src/share.ts', 'a');
  repo.write('skill/src/cli.ts', 'a');
  repo.write('obsidian/src/main.ts', 'a');
  repo.commit('start');
  return repo;
}

const unitById = (id) => config.units.find((unit) => unit.id === id);
const reported = (repo) => bumpReports(config, repo.io).map((report) => report.unit);

describe('version numbers', () => {
  it('T-2920: reads x.y.z only and compares by number, not by text', () => {
    assert.deepEqual(parseVersion('0.10.2'), [0, 10, 2]);
    for (const bad of ['v0.1.0', '0.1', '01.2.3', '1.2.3-beta', '', undefined]) {
      assert.equal(parseVersion(bad), null, String(bad));
    }
    assert.ok(compareVersions('0.10.0', '0.9.0') > 0);
    assert.ok(compareVersions('0.9.1', '0.9.1') === 0);
    assert.ok(compareVersions('1.0.0', '0.99.99') > 0);
  });
});

describe('the version files of a unit', () => {
  it('T-2921: all files of a unit holding the same version are fine', () => {
    const repo = started();
    assert.deepEqual(consistencyProblems(config, repo.io), []);
    assert.equal(readUnit(unitById('core'), repo.io).version, '0.9.0');
  });

  it('T-2922: a file with another version, a missing file or a missing version is reported', () => {
    const repo = started();
    repo.version('obsidian/package.json', '0.1.1');
    repo.write('skill/plugin.json', '{"name":"x"}');
    repo.write('web/package.json', 'not json');
    rmSync(join(repo.root, 'versions.json'));
    const problems = consistencyProblems(config, repo.io);
    assert.equal(problems.length, 4);
    assert.match(problems[0], /web\/package.json has no x\.y\.z version/);
    assert.match(
      problems.join('\n'),
      /manifest.json is 0\.1\.0, but obsidian\/package.json is 0\.1\.1/,
    );
    assert.match(problems.join('\n'), /versions.json does not exist/);
    assert.match(problems.join('\n'), /web\/package.json has no x\.y\.z version/);
    assert.match(problems.join('\n'), /skill\/plugin.json has no x\.y\.z version/);
  });

  it('T-2923: versions.json needs a key for the manifest version', () => {
    const repo = started();
    repo.write('versions.json', '{"0.0.9":"1.8.7"}\n');
    assert.match(
      consistencyProblems(config, repo.io).join('\n'),
      /versions\.json has no key for 0\.1\.0/,
    );
    repo.write('versions.json', '{"0.0.9":"1.8.7","0.1.0":"1.8.7"}\n');
    assert.deepEqual(consistencyProblems(config, repo.io), []);
  });
});

describe('the scope of a unit', () => {
  it('T-2924: counts source in scope, not tests, e2e, version files or other units', () => {
    const web = unitById('web');
    assert.equal(inScope('web/src/files/a.ts', web, config), true);
    assert.equal(inScope('web/index.html', web, config), true);
    assert.equal(inScope('web/src/files/a.test.ts', web, config), false);
    assert.equal(inScope('web/src/e2e/a.ts', web, config), false);
    assert.equal(inScope('web/package.json', web, config), false);
    assert.equal(inScope('core/src/a.ts', web, config), false);
    // The skill uses one module of web, not all of it.
    const skill = unitById('skill');
    assert.equal(inScope('web/src/share.ts', skill, config), true);
    assert.equal(inScope('web/src/main.ts', skill, config), false);
  });
});

describe('the commit that set the version', () => {
  it('T-2925: is the oldest commit of the run, even after other edits of the file', () => {
    const repo = started();
    repo.version('web/package.json', '0.9.1');
    const bump = repo.commit('web 0.9.1');
    repo.write('web/package.json', `${JSON.stringify({ version: '0.9.1', private: true })}\n`);
    repo.commit('another edit of the file');
    const web = unitById('web');
    assert.deepEqual(findBase(web, '0.9.1', repo.io), { base: bump, pending: false });
  });

  it('T-2926: a version that no commit holds yet is pending', () => {
    const repo = started();
    repo.version('web/package.json', '0.9.1');
    assert.deepEqual(findBase(unitById('web'), '0.9.1', repo.io), { base: null, pending: true });
  });
});

describe('the bump check', () => {
  it('T-2927: nothing changed since the versions were set: nothing to bump', () => {
    assert.deepEqual(reported(started()), []);
  });

  it('T-2928: a change of the scope without a bump reports that unit, with the files', () => {
    const repo = started();
    repo.write('web/src/main.ts', 'b');
    repo.commit('web change');
    const reports = bumpReports(config, repo.io);
    assert.deepEqual(
      reports.map((report) => [report.unit, report.version, report.files]),
      [['web', '0.9.0', ['web/src/main.ts']]],
    );
  });

  it('T-2929: tests, e2e and files outside every scope never ask for a bump', () => {
    const repo = started();
    repo.write('web/src/main.test.ts', 'b');
    repo.write('web/src/e2e/a.ts', 'b');
    repo.write('docs/readme.md', 'b');
    repo.commit('only tests and docs');
    assert.deepEqual(reported(repo), []);
  });

  it('T-2930: a bump clears the report, and a later change asks again from the new base', () => {
    const repo = started();
    repo.write('web/src/main.ts', 'b');
    repo.commit('web change');
    repo.version('web/package.json', '0.9.1');
    repo.commit('web 0.9.1');
    assert.deepEqual(reported(repo), []);
    repo.write('web/src/main.ts', 'c');
    repo.commit('web change again');
    const [report] = bumpReports(config, repo.io);
    assert.equal(report.unit, 'web');
    assert.equal(report.version, '0.9.1');
  });

  it('T-2931: a bump that is not committed yet counts', () => {
    const repo = started();
    repo.write('web/src/main.ts', 'b');
    repo.commit('web change');
    repo.version('web/package.json', '0.9.1');
    assert.deepEqual(reported(repo), []);
  });

  it('T-2932: changes in the working tree, committed or not, and new files count', () => {
    const repo = started();
    repo.write('skill/src/cli.ts', 'b');
    repo.write('web/src/new.ts', 'new');
    assert.deepEqual(reported(repo), ['web', 'skill']);
  });

  it('T-2933: the skill follows the share link module of web, not the rest of web', () => {
    const repo = started();
    repo.write('web/src/main.ts', 'b');
    repo.commit('web only');
    assert.deepEqual(reported(repo), ['web']);
    repo.write('web/src/share.ts', 'b');
    repo.commit('share link');
    assert.deepEqual(reported(repo), ['web', 'skill']);
  });

  it('T-2934: a new core version asks every unit that bundles core for a bump', () => {
    const repo = started();
    repo.write('core/src/a.ts', 'b');
    repo.version('core/package.json', '0.9.1');
    repo.commit('core 0.9.1');
    const reports = bumpReports(config, repo.io);
    assert.deepEqual(
      reports.map((report) => report.unit),
      ['web', 'skill'],
    );
    assert.deepEqual(reports[0].bundleChanges, [{ unit: 'core', from: '0.9.0', to: '0.9.1' }]);
    assert.deepEqual(reports[0].files, []);
    // The shell that bumps after the core stops being reported; the other keeps being reported.
    repo.version('web/package.json', '0.9.2');
    repo.commit('web 0.9.2');
    assert.deepEqual(reported(repo), ['skill']);
  });

  it('T-2935: a change of core without its bump reports core, not the shells', () => {
    const repo = started();
    repo.write('core/src/a.ts', 'b');
    repo.commit('core change');
    assert.deepEqual(reported(repo), ['core']);
  });

  it('T-2936: a unit that a Release deploys is never asked for a bump on a push', () => {
    const repo = started();
    repo.write('obsidian/src/main.ts', 'b');
    repo.commit('plugin change');
    assert.deepEqual(reported(repo), []);
  });

  it('T-2937: tells the unit, the version, the base and the changed files', () => {
    const text = describeBump({
      unit: 'web',
      version: '0.9.0',
      base: 'abcdef0123456789',
      files: Array.from({ length: 10 }, (_, n) => `web/src/f${String(n)}.ts`),
      bundleChanges: [
        { unit: 'core', from: '0.9.0', to: '0.9.1' },
        { unit: 'editor', from: '0.9.0', to: '0.9.2' },
      ],
    });
    assert.match(text, /^web 0\.9\.0: needs a bump \(the version was set in abcdef0\)/);
    assert.match(
      text,
      /10 file\(s\) of its scope changed: web\/src\/f0\.ts, .*f7\.ts \(\+2 more\)/,
    );
    assert.match(
      text,
      /\n {2}core changed 0\.9\.0 → 0\.9\.1\n {2}editor changed 0\.9\.0 → 0\.9\.2$/,
    );
  });

  it('T-2952: a new editor version asks the web for a bump, not the skill, which does not bundle it', () => {
    const repo = started();
    repo.write('editor/src/a.ts', 'b');
    repo.version('editor/package.json', '0.9.1');
    repo.commit('editor 0.9.1');
    const reports = bumpReports(config, repo.io);
    assert.deepEqual(
      reports.map((report) => report.unit),
      ['web'],
    );
    assert.deepEqual(reports[0].bundleChanges, [{ unit: 'editor', from: '0.9.0', to: '0.9.1' }]);
  });

  it('T-2953: a new core version asks the web and the skill, and the editor is not asked for it', () => {
    const repo = started();
    repo.write('core/src/a.ts', 'b');
    repo.version('core/package.json', '0.9.1');
    repo.commit('core 0.9.1');
    assert.deepEqual(reported(repo), ['web', 'skill']);
  });
});

describe('the tag of a Release', () => {
  it('T-2938: the shape of the tag picks the unit', () => {
    assert.equal(resolveTag(config, 'v0.9.1').unit.id, 'web');
    assert.equal(resolveTag(config, 'skill-v0.9.1').unit.id, 'skill');
    assert.equal(resolveTag(config, '0.1.0').unit.id, 'obsidian');
    assert.equal(resolveTag(config, '0.1.0').version, '0.1.0');
    assert.match(
      resolveTag(config, 'desktop-v0.1.0').error,
      /no unit has the tag prefix "desktop-v"/,
    );
    assert.match(resolveTag(config, 'latest').error, /not a version tag/);
  });

  it('T-2939: a tag that equals the unit version and is higher than the earlier tags passes', () => {
    const repo = started();
    repo.tag('v0.9.0');
    repo.tag('skill-v0.9.0');
    repo.tag('0.0.9');
    repo.version('web/package.json', '0.9.1');
    repo.commit('web 0.9.1');
    assert.deepEqual(releaseProblems(config, 'v0.9.1', repo.io), []);
    // A tag of another unit with a higher number does not matter.
    repo.tag('skill-v1.0.0');
    assert.deepEqual(releaseProblems(config, 'v0.9.1', repo.io), []);
  });

  it('T-2940: a tag that differs from the version files fails', () => {
    const repo = started();
    const problems = releaseProblems(config, 'v0.9.1', repo.io);
    assert.match(problems.join('\n'), /the version of web is 0\.9\.0, the tag says 0\.9\.1/);
    assert.match(
      releaseProblems(config, '0.2.0', repo.io).join('\n'),
      /the version of obsidian is 0\.1\.0, the tag says 0\.2\.0/,
    );
  });

  it('T-2941: a tag that is not higher than an earlier tag of its unit fails', () => {
    const repo = started();
    repo.tag('v0.9.0');
    // A tag is not compared with itself.
    assert.deepEqual(releaseProblems(config, 'v0.9.0', repo.io), []);
    repo.write('web/src/main.ts', 'b');
    repo.commit('web change');
    repo.tag('v0.10.0');
    repo.version('web/package.json', '0.9.5');
    repo.commit('web 0.9.5');
    assert.match(
      releaseProblems(config, 'v0.9.5', repo.io).join('\n'),
      /v0\.9\.5: not higher than the earlier tag v0\.10\.0/,
    );
  });

  it('T-2942: the version files must agree for the tag as well', () => {
    const repo = started();
    repo.version('skill/plugin.json', '0.9.1');
    repo.version('skill/package.json', '0.9.1');
    repo.version('skill/plugin.json', '0.9.2');
    const problems = releaseProblems(config, 'skill-v0.9.1', repo.io);
    assert.match(
      problems.join('\n'),
      /skill\/plugin.json is 0\.9\.2, but skill\/package.json is 0\.9\.1/,
    );
  });
});

describe('the bundles of a unit', () => {
  it('T-2954: a bundle that names no unit is a problem', () => {
    const repo = started();
    const broken = {
      ...config,
      units: config.units.map((unit) =>
        unit.id === 'web' ? { ...unit, bundles: ['core', 'fonts'] } : unit,
      ),
    };
    assert.deepEqual(consistencyProblems(broken, repo.io), [
      'web: bundles fonts, but no unit has that id',
    ]);
  });
});

describe('scripts/versions.json', () => {
  const real = loadConfig();
  const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '../..');
  const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: repoRoot, encoding: 'utf8' })
    .split('\0')
    .filter((path) => path !== '');

  it('T-2943: the units have their own ids and tag prefixes, and their version files agree', () => {
    const ids = real.units.map((unit) => unit.id);
    assert.equal(new Set(ids).size, ids.length);
    const prefixes = real.units.map((unit) => unit.tagPrefix).filter((prefix) => prefix !== null);
    assert.equal(new Set(prefixes).size, prefixes.length);
    const real_ids = new Set(ids);
    for (const unit of real.units) {
      for (const id of unit.bundles ?? []) assert.ok(real_ids.has(id), `${unit.id} bundles ${id}`);
    }
    assert.deepEqual(consistencyProblems(real, gitIo(repoRoot)), []);
  });

  it('T-2944: every version file and every scope glob matches a file of the repository', async () => {
    const { globToRegExp } = await import('./co-change.mjs');
    const missing = [];
    for (const unit of real.units) {
      for (const path of unit.versionFiles) {
        if (!tracked.includes(path)) missing.push(`${unit.id}: ${path}`);
      }
      for (const glob of unit.scope) {
        if (!tracked.some((path) => globToRegExp(glob).test(path))) {
          missing.push(`${unit.id}: scope ${glob}`);
        }
      }
    }
    assert.deepEqual(missing, []);
  });
});
