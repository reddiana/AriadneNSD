// @vitest-environment happy-dom
// The editor area's CSS in a document (03-editor 1).
import { describe, expect, it } from 'vitest';

import { editorCss, installStyles } from './styles';

describe('installStyles', () => {
  it('T-3501: adds the CSS to a document once, without a <style> element, and hides what is not in use', () => {
    installStyles(document, null);
    installStyles(document, null);
    expect(document.adoptedStyleSheets).toHaveLength(1);
    expect(document.querySelector('style')).toBeNull();
    expect(editorCss(null)).toContain('.ans-canvas .ans-is-hidden { display: none; }');
  });
});
