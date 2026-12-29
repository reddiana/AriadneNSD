// @vitest-environment happy-dom
// Writes the real editor's screen as HTML for the design study M123 (not a test of the product).
import { mkdirSync, writeFileSync } from 'node:fs';
import { act, render } from '@testing-library/react';
import { expect, it } from 'vitest';

import { createEditor } from '../create-editor';
import { memoryClipboard, memoryStore } from '../engine-test-support';
import { editorCss } from '../dom/styles';
import { examples } from '../examples/examples';
import { EditorApp } from './editor-app';
import { chromeCss } from './styles';
import { memorySettings } from './test-support';

it('captures the screen', () => {
  const out = process.env['CAPTURE_DIR'] ?? '';
  mkdirSync(out, { recursive: true });
  const sizes: string[] = [];
  for (const example of examples) {
    const host = document.createElement('div');
    const handle = createEditor({
      host,
      shellVersion: '1.0.0',
      settings: memorySettings(),
      appearance: { scheme: 'light', uiFont: 'sans-serif' },
      doc: { store: memoryStore(), text: null, doc: example.build({ headStyle: 'title', locale: 'ko' }) },
      fonts: () => Promise.reject(new Error('not saved')),
      clipboard: memoryClipboard(),
      locale: 'ko',
    } as never);
    const { container, unmount } = render(
      <EditorApp
        handle={handle}
        canvas={host}
        locale="ko"
        appearance={{ scheme: 'light', uiFont: 'sans-serif' }}
        settings={memorySettings()}
        examples={{ open: () => undefined, isFirstVisit: false, onWelcomed: () => undefined }}
      />,
    );
    act(() => {
      handle.focus();
    });
    writeFileSync(`${out}/${example.id}.html`, container.innerHTML);
    const svg = host.querySelector('.ans-document svg');
    sizes.push(`${example.id} ${svg?.getAttribute('width') ?? '?'} ${svg?.getAttribute('height') ?? '?'} ${String(container.innerHTML.length)}`);
    unmount();
    handle.dispose();
  }
  writeFileSync(`${out}/chrome.css`, chromeCss);
  writeFileSync(`${out}/editor.css`, editorCss(null));
  writeFileSync(`${out}/sizes.txt`, sizes.join('\n'));
  expect(sizes.length).toBeGreaterThan(0);
});
