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

/** Obsidian's view type for pictures, the one `.svg` files open with by default. */
export const imageViewType = 'image';

/** The part of `app` that says which view opens each extension (`viewRegistry`, private). */
export type ViewRegistryHost = {
  readonly viewRegistry?: { readonly typeByExtension?: Readonly<Record<string, string>> };
};

/**
 * The view types an `.svg` file can be opened with now: Obsidian's picture view, the view another
 * plugin put on the `svg` extension in its place (drawio-obsidian does), and draw.io's editor (on
 * the `drawio` extension), which its "Edit diagram" menu item opens for every `.svg` and which can
 * only say "Not a diagram file" for ours. Read each time, because plugins load and unload.
 */
export function svgViewTypes(app: object): ReadonlySet<string> {
  const types = (app as ViewRegistryHost).viewRegistry?.typeByExtension;
  return new Set([imageViewType, types?.svg, types?.drawio].filter((type) => type !== undefined));
}

/**
 * The state with its type changed to `viewType` when it opens an `.ns.svg` file in one of the
 * `svgTypes` (the views `.svg` opens with); any other state as it is. Plain `.svg` keeps opening
 * as before (R-OBS-06), and side views that name the file (outline, backlinks) are left alone.
 */
export function redirectedState(
  state: ViewStateLike,
  viewType: string,
  isNsPath: (path: string) => boolean,
  svgTypes: ReadonlySet<string>,
): ViewStateLike {
  const file = state.state?.file;
  if (
    state.type !== viewType &&
    svgTypes.has(state.type) &&
    typeof file === 'string' &&
    isNsPath(file)
  ) {
    return { ...state, type: viewType };
  }
  return state;
}

/**
 * Wraps `setViewState` so `.ns.svg` opens in our view (R-OBS-05): registering the extension
 * `ns.svg` has no effect, because Obsidian takes only the part after the last dot. `svgTypes`
 * gives the views `.svg` opens with at the moment of the call. Returns the function that puts
 * the original back (on unload).
 */
export function wrapSetViewState(
  host: SetViewStateHost,
  viewType: string,
  isNsPath: (path: string) => boolean,
  svgTypes: () => ReadonlySet<string>,
): () => void {
  const original = host.setViewState;
  host.setViewState = function (this: unknown, state, eState) {
    return original.call(this, redirectedState(state, viewType, isNsPath, svgTypes()), eState);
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
