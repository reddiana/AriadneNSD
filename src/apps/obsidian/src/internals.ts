// Everything that leans on Obsidian's private internals, in one place (04-obsidian-plugin 1 "남은
// 위험"): the `setViewState` wrapper that opens `.ns.svg` in our tab, and the embedded pictures'
// DOM (`.internal-embed` with its `src`, the `<img>` inside). An Obsidian update can break these;
// the checks to run on each new Obsidian version are in 04-obsidian-plugin 7.

/** The view state Obsidian passes to `WorkspaceLeaf.setViewState` (only what we read). */
export type ViewStateLike = {
  readonly type: string;
  readonly state?: Record<string, unknown>;
};

/** The part of `WorkspaceLeaf.prototype` the wrapper replaces. */
export type SetViewStateHost = {
  setViewState: (this: unknown, state: ViewStateLike, eState?: unknown) => Promise<void>;
};

/** Obsidian's view type for pictures, the one `.svg` files open with. */
export const imageViewType = 'image';

/**
 * The state with its type changed to `viewType` when it opens an `.ns.svg` file in the image
 * view; any other state as it is (plain `.svg` keeps opening as a picture, R-OBS-06).
 */
export function redirectedState(
  state: ViewStateLike,
  viewType: string,
  isNsPath: (path: string) => boolean,
): ViewStateLike {
  const file = state.state?.file;
  if (state.type === imageViewType && typeof file === 'string' && isNsPath(file)) {
    return { ...state, type: viewType };
  }
  return state;
}

/**
 * Wraps `setViewState` so `.ns.svg` opens in our view (R-OBS-05): registering the extension
 * `ns.svg` has no effect, because Obsidian takes only the part after the last dot. Returns the
 * function that puts the original back (on unload).
 */
export function wrapSetViewState(
  host: SetViewStateHost,
  viewType: string,
  isNsPath: (path: string) => boolean,
): () => void {
  const original = host.setViewState;
  host.setViewState = function (this: unknown, state, eState) {
    return original.call(this, redirectedState(state, viewType, isNsPath), eState);
  };
  return () => {
    host.setViewState = original;
  };
}

/** One place that shows notes: a tab's root element and the path of its note (for links). */
export type EmbedRoot = { readonly root: ParentNode; readonly sourcePath: string };

/**
 * Points the embedded pictures of a changed file at a new URL (R-OBS-04): Obsidian draws an
 * embed once and keeps its cached URL. `resolve` turns an embed's link (`src`, without `|size`)
 * into a vault path from its note; `url` is the file's resource path, whose query (the
 * modification time) is new, so the picture loads again. Returns how many pictures changed.
 */
export function refreshEmbeds(
  roots: Iterable<EmbedRoot>,
  targetPath: string,
  url: string,
  resolve: (link: string, sourcePath: string) => string | null,
): number {
  let count = 0;
  for (const { root, sourcePath } of roots) {
    for (const embed of root.querySelectorAll('.internal-embed')) {
      const link = (embed.getAttribute('src') ?? '').split('|')[0] ?? '';
      if (link === '' || resolve(link, sourcePath) !== targetPath) {
        continue;
      }
      for (const img of embed.querySelectorAll('img')) {
        img.setAttribute('src', url);
        count += 1;
      }
    }
  }
  return count;
}
