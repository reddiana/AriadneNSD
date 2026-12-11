// The privacy policy (06-web 5.3) across the site: the user guide, the gallery and the documentation
// site link it, and no part of the site loads anything from another server that the policy does
// not tell. It reads the other apps' and the site's files as text (an app imports no other app).
import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

const read = (path: string): string => readFileSync(new URL(path, import.meta.url), 'utf8');

describe('links to the privacy pages', () => {
  it('T-2466: the user guide links the page in its own language', () => {
    expect(read('../../manual/pages/en.html')).toContain('<a href="../privacy/">Privacy</a>');
    expect(read('../../manual/pages/ko.html')).toContain(
      '<a href="../../privacy/ko/">개인정보 처리방침</a>',
    );
    expect(read('../../manual/pages/de.html')).toContain(
      '<a href="../../privacy/de/">Datenschutz</a>',
    );
  });

  it('T-2467: the documentation site links the page in its footer and loads it for real', () => {
    const layout = read('../../../../site/quartz.layout.ts');
    expect(layout).toContain('Privacy: "/privacy/"');
    expect(layout).toContain('"개인정보 처리방침": "/privacy/ko/"');
    expect(layout).toContain('Datenschutz: "/privacy/de/"');
    // Quartz's page switching would replace only the body of a page it did not make.
    expect(read('../../../../site/patch-quartz.mjs')).toContain('privacy\\\\/');
  });
});

describe('what the privacy pages promise', () => {
  it('T-2468: the documentation site takes no font, style or script from another server', () => {
    const config = read('../../../../site/quartz.config.ts');
    expect(config).toContain('fontOrigin: "local"');
    expect(config).not.toContain('Plugin.Latex(');
    const patch = read('../../../../site/patch-quartz.mjs');
    expect(patch).toContain('/static/fonts/fonts.css');
    expect(patch).toContain('/static/mermaid/mermaid.esm.min.mjs');
  });

  it('T-2471: the app, the user guide and the gallery load nothing from another server but the analytics beacon', () => {
    // A new outside service here must be told in the privacy pages first (sections 3, 4 and 7).
    const files = [
      '../index.html',
      '../../manual/pages/en.html',
      '../../manual/pages/ko.html',
      '../../manual/pages/de.html',
      '../../manual/pages/ref-en.html',
      '../../manual/pages/ref-ko.html',
      '../../manual/pages/ref-de.html',
      '../../manual/pages/style.css',
      '../../manual/pages/copy.js',
      '../../gallery/build.mjs',
      '../../gallery/pages/gallery.js',
      '../../gallery/pages/style.css',
    ];
    const loads = [
      /<(?:script|img|iframe|video|audio|source)[^>]*\ssrc="(https?:[^"]+)"/g,
      // (canonical and alternate links name the page's own addresses; the browser loads nothing from them)
      /<link(?![^>]*\srel="(?:canonical|alternate)")[^>]*\shref="(https?:[^"]+)"/g,
      /\.src\s*=\s*['"](https?:[^'"]+)['"]/g,
      /url\(\s*['"]?(https?:[^'")]+)/g,
      /@import\s+['"](https?:[^'"]+)/g,
      /fetch\(\s*['"](https?:[^'"]+)/g,
    ];
    let beacons = 0;
    for (const file of files) {
      const text = read(file);
      const outside = loads.flatMap((pattern) =>
        [...text.matchAll(pattern)].map((match) => match[1] ?? ''),
      );
      const others = outside.filter(
        (url) => url !== 'https://static.cloudflareinsights.com/beacon.min.js',
      );
      beacons += outside.length - others.length;
      expect(others, file).toEqual([]);
    }
    // The patterns do find what is there: the beacon in the app, the three guides and the gallery.
    expect(beacons).toBe(5);
  });

  it('T-2472: no part of the site loads the analytics beacon in a browser that sends GPC or Do Not Track', () => {
    for (const file of [
      '../index.html',
      '../../manual/pages/en.html',
      '../../manual/pages/ko.html',
      '../../manual/pages/de.html',
      '../../gallery/build.mjs',
      '../../../../site/patch-quartz.mjs',
    ]) {
      const text = read(file);
      // Both signals are read and either one turns the beacon off (the flag's name differs per file).
      expect(text, file).toMatch(
        /navigator\.globalPrivacyControl\s*===\s*true\s*\|\|\s*navigator\.doNotTrack\s*===\s*['"]1['"]\s*\)\s*\w+\s*=\s*true/,
      );
    }
  });
});
