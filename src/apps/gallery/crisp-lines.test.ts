// The gallery's copy of the editor's crisp lines (M88, pages/crisp-lines.js): the same cases as the
// editor's T-1480, T-1481 and T-1483, so the gallery shows lines as the editor does.
import { readFileSync } from 'node:fs';
import { Window } from 'happy-dom';
import { describe, expect, it } from 'vitest';

type Shape = {
  localName: string;
  attributes: Record<string, string>;
  getAttribute: (name: string) => string | null;
  style: { strokeWidth: string; shapeRendering: string };
};
type Crisp = {
  crispStrokeWidth: (width: number, scale: number) => number;
  isAxisAlignedPath: (data: string) => boolean;
  snapCrispStrokes: (
    root: { querySelectorAll: (selector: string) => Shape[] },
    scale: number,
  ) => void;
  avoidPixelTies: (svg: { querySelector: (selector: string) => unknown }) => void;
};

const code = readFileSync(new URL('pages/crisp-lines.js', import.meta.url), 'utf8');
// The page script is plain JS with no exports: run it and take its functions.
// eslint-disable-next-line @typescript-eslint/no-implied-eval -- see above
const load = new Function(
  `${code}\nreturn { crispStrokeWidth, isAxisAlignedPath, snapCrispStrokes, avoidPixelTies };`,
) as () => Crisp;
const crisp = load();

const shape = (localName: string, attributes: Record<string, string>): Shape => ({
  localName,
  attributes,
  getAttribute: (name) => attributes[name] ?? null,
  style: { strokeWidth: '', shapeRendering: '' },
});

describe('gallery crisp lines', () => {
  it('T-1630: gives every stroke a whole number of device pixels at the display scale, as the editor does', () => {
    for (const scale of [1, 1.1, 1.25, 1.5, 1.75, 2, 2.5]) {
      for (const width of [1, 3]) {
        const pixels = crisp.crispStrokeWidth(width, scale) * scale;
        expect(pixels).toBeCloseTo(Math.round(pixels), 9);
        expect(Math.round(pixels)).toBeGreaterThanOrEqual(1);
      }
    }
    expect(crisp.crispStrokeWidth(1, 1)).toBe(1);
    expect(crisp.isAxisAlignedPath('M24 64 L186 64')).toBe(true);
    expect(crisp.isAxisAlignedPath('M77 49.44 L77 84')).toBe(true);
    expect(crisp.isAxisAlignedPath('M0 0 L10 0 L10 -5.5')).toBe(true);
    expect(crisp.isAxisAlignedPath('M24 24 L99 84 L184 24')).toBe(false);
    expect(crisp.isAxisAlignedPath('M137 104.5 L146 95.5')).toBe(false);
    expect(crisp.isAxisAlignedPath('M0 0 C1 1 2 2 3 3 Z')).toBe(false);
    expect(crisp.isAxisAlignedPath('M0 0')).toBe(false);
  });

  it('T-1631: snaps crisp-edged shapes and straight unfilled paths, leaves diagonals, and clears the width at 100%', () => {
    const rect = shape('rect', { 'stroke-width': '1', 'shape-rendering': 'crispEdges' });
    const bar = shape('path', { d: 'M31 64 L31 96', fill: 'none', 'stroke-width': '1' });
    const diagonal = shape('path', { d: 'M418 244 L662 292', fill: 'none', 'stroke-width': '1' });
    const icon = shape('path', { d: 'M708 312.5 L717 303.5', fill: 'none', 'stroke-width': '1.1' });
    const root = { querySelectorAll: () => [rect, bar, diagonal, icon] };
    crisp.snapCrispStrokes(root, 1.5);
    expect(rect.style.strokeWidth).toBe(`${String(2 / 1.5)}px`);
    expect(bar.style.strokeWidth).toBe(`${String(2 / 1.5)}px`);
    expect(bar.style.shapeRendering).toBe('crispEdges');
    for (const line of [diagonal, icon]) {
      expect(line.style).toEqual({ strokeWidth: '', shapeRendering: '' });
    }
    crisp.snapCrispStrokes(root, 1);
    expect(rect.style.strokeWidth).toBe('');
    expect(bar.style.strokeWidth).toBe('');
    crisp.snapCrispStrokes(root, Number.NaN);
    expect(rect.style.strokeWidth).toBe('');
  });

  it('T-3713: moves the drawing off the ties between two device pixels, and leaves a file without the drawing group alone', () => {
    const group = { transform: 'translate(.5 .5)' };
    const element = {
      setAttribute: (name: 'transform', value: string) => {
        group[name] = value;
      },
    };
    crisp.avoidPixelTies({
      querySelector: (selector) => (selector === 'g.ans-render' ? element : null),
    });
    expect(group.transform).toBe('translate(.55 .55)');
    expect(() => {
      crisp.avoidPixelTies({ querySelector: () => null });
    }).not.toThrow();
  });

  it('T-1633: picks its shapes with the real selector: crisp-edged elements and unfilled paths, not filled paths or shapes without a stroke width', () => {
    const window = new Window();
    const svg = new window.DOMParser().parseFromString(
      `<svg xmlns="http://www.w3.org/2000/svg">
        <rect id="rect" shape-rendering="crispEdges" stroke-width="1" />
        <line id="line" shape-rendering="crispEdges" stroke-width="1" />
        <path id="bar" d="M31 64 L31 96" fill="none" stroke-width="1" />
        <path id="filled" d="M0 0 L10 0" fill="#fff" stroke-width="1" />
        <path id="default-fill" d="M0 0 L10 0" stroke-width="1" />
        <g id="group" shape-rendering="crispEdges" />
      </svg>`,
      'image/svg+xml',
    ).documentElement;
    const style = (id: string) =>
      (svg.querySelector(`#${id}`) as unknown as { style: Shape['style'] }).style;
    crisp.snapCrispStrokes(svg as unknown as Parameters<Crisp['snapCrispStrokes']>[0], 1.5);
    for (const id of ['rect', 'line', 'bar']) {
      expect(style(id).strokeWidth, id).toBe(`${String(2 / 1.5)}px`);
    }
    expect(style('bar').shapeRendering).toBe('crispEdges');
    for (const id of ['filled', 'default-fill', 'group']) {
      expect(style(id).strokeWidth, id).toBe('');
      expect(style(id).shapeRendering, id).toBe('');
    }
    void window.happyDOM.close();
  });
});
