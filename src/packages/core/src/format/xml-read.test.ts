import { describe, expect, it } from 'vitest';

import { decodeEntities, parseXml } from './xml-read';

describe('minimal XML reader', () => {
  it('T-2650 · R-EXP-05: reads declaration, comments, nested and self-closing elements', () => {
    const result = parseXml(
      '<?xml version="1.0" encoding="UTF-8"?>\n<!-- hi -->\n<a x="1" y=\'two\'>\n\t<b/>\n\ttext<c z="3"></c><![CDATA[ <ignored> ]]>\n</a>\n',
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.root.name).toBe('a');
      expect(result.root.attrs.get('x')).toBe('1');
      expect(result.root.attrs.get('y')).toBe('two');
      expect(result.root.children.map((child) => child.name)).toEqual(['b', 'c']);
      expect(result.root.children[1]?.attrs.get('z')).toBe('3');
    }
  });

  it('T-2651 · R-EXP-05: decodes the five named and the numeric entities in attributes', () => {
    expect(decodeEntities('&amp;&lt;&gt;&quot;&apos;&#65;&#x42;&#60;')).toBe('&<>"\'AB<');
    expect(decodeEntities('&unknown; &#xZZ; &#1114112;')).toBe('&unknown; &#xZZ; &#1114112;');
    const result = parseXml('<a t="&#34;a &#60;- b&#34;"/>');
    expect(result.ok && result.root.attrs.get('t')).toBe('"a <- b"');
  });

  it('T-2652 · R-EXP-05: malformed input is damaged, never a throw', () => {
    for (const source of [
      '',
      'just text',
      '<a>',
      '<a></b>',
      '<a x=1/>',
      '<a x="1/>',
      '<a x/>',
      '<a/><b/>',
      '<a><!-- open </a>',
      '<a/>trailing',
      '</a>',
      '<>',
      '<a>'.repeat(500),
    ]) {
      expect(parseXml(source)).toEqual({ ok: false });
    }
  });
});
