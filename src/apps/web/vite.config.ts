import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { defineConfig, runnerImport } from 'vite';

import { galleryAnswer } from './dev-gallery';
import { languageOfPath, languagePage, pageLanguages } from './site-languages';

const here = (path: string): string => fileURLToPath(new URL(path, import.meta.url));

type ModuleGraph = {
  getModuleInfo(id: string): {
    readonly importedIds: ReadonlyArray<string>;
    readonly dynamicImporters: ReadonlyArray<string>;
  } | null;
};

/**
 * Modules the bundler divides better on its own: a package's index names code that is only fetched
 * later (the subsetter, the examples' diagrams) next to code the first screen draws with.
 */
const mixedModules = /\/(packages\/fonts\/src\/|fflate\/|editor\/src\/examples\/build-example)/;

const firstScreens = new WeakMap<ModuleGraph, ReadonlySet<string>>();

/** What the entry script imports statically, itself and `mixedModules` left out. Once per build. */
function firstScreenOf(graph: ModuleGraph): ReadonlySet<string> {
  const known = firstScreens.get(graph);
  if (known !== undefined) {
    return known;
  }
  const found = new Set<string>();
  const queue = [here('src/main.tsx').replaceAll('\\', '/')];
  for (let id = queue.pop(); id !== undefined; id = queue.pop()) {
    for (const imported of graph.getModuleInfo(id)?.importedIds ?? []) {
      // A package's index also names modules that are fetched later.
      const isFetchedLater = (graph.getModuleInfo(imported)?.dynamicImporters.length ?? 0) > 0;
      const isMixed = mixedModules.test(imported.replaceAll('\\', '/'));
      if (!found.has(imported) && !isFetchedLater && !isMixed) {
        found.add(imported);
        queue.push(imported);
      }
    }
  }
  firstScreens.set(graph, found);
  return found;
}

/**
 * Puts what the first screen loads into one chunk (ADR-0061). Left alone, the bundler makes a
 * small chunk of whatever the first screen shares with code that is fetched later, and many small
 * files are larger, gzipped, than one: each modal taken out would win almost nothing.
 *
 * A module left out here that only this chunk uses would land in the entry script, and this chunk
 * would import the entry, which waits for the check mode (`?perf`) at its top level: neither would
 * end. scripts/check-size.mjs refuses such a build.
 */
function firstScreenChunk(id: string, graph: ModuleGraph): string | null {
  return firstScreenOf(graph).has(id) ? 'first-screen' : null;
}

/**
 * The files for AI assistants at the site's root (R-WEB-10, 06-web 3.1): `/llms.txt`, filled from
 * guide/llms.txt with core's lists of values, and `/model.schema.json`, core's JSON Schema of the
 * model (its source stays with the parser it describes). The short guide in index.html is filled
 * the same way. The dev server answers the same addresses.
 */
function guideForAi(): Plugin {
  const schema = here('../../packages/core/schema/model.schema.json');
  const template = here('guide/llms.txt');
  let fill: ((text: string) => string) | null = null;
  // The filler is TypeScript that imports core: Vite's module runner loads it.
  const filler = async (): Promise<(text: string) => string> => {
    if (fill === null) {
      const { module } = await runnerImport<{ fillGuide: (text: string) => string }>(
        here('src/files/llms-guide.ts'),
        { configFile: false, logLevel: 'error' },
      );
      fill = module.fillGuide;
    }
    return fill;
  };
  const guide = async (): Promise<string> => (await filler())(readFileSync(template, 'utf8'));
  return {
    name: 'ariadne-nsd-guide-for-ai',
    configureServer(server) {
      server.middlewares.use('/model.schema.json', (_request, response) => {
        response.setHeader('Content-Type', 'application/schema+json; charset=utf-8');
        response.end(readFileSync(schema));
      });
      server.middlewares.use('/llms.txt', (_request, response, next) => {
        guide().then((text) => {
          response.setHeader('Content-Type', 'text/plain; charset=utf-8');
          response.end(text);
        }, next);
      });
    },
    transformIndexHtml: {
      order: 'pre',
      handler: async (html) => (await filler())(html),
    },
    async generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'llms.txt', source: await guide() });
      this.emitFile({
        type: 'asset',
        fileName: 'model.schema.json',
        source: readFileSync(schema, 'utf8'),
      });
    },
  };
}

/**
 * The privacy page (06-web 5.3): static pages kept as they are, at /privacy/ (English),
 * /privacy/de/ (German, the one that counts) and /privacy/ko/ (Korean). Each carries its style,
 * so a page opened from the repository shows as on the site. The dev server answers the same
 * addresses. The header's logos lie beside them (privacy/logo-large.svg, privacy/wordmark.svg,
 * copies of the diary's files, checked by a test).
 */
const privacyPages = [
  { fileName: 'privacy/index.html', path: '/' },
  { fileName: 'privacy/de/index.html', path: '/de/' },
  { fileName: 'privacy/ko/index.html', path: '/ko/' },
] as const;
const privacyAssets = ['logo-large.svg', 'wordmark.svg'] as const;

function privacy(): Plugin {
  return {
    name: 'ariadne-nsd-privacy',
    configureServer(server) {
      server.middlewares.use('/privacy', (request, response, next) => {
        const path = (request.url ?? '/').split('?')[0];
        const asset = privacyAssets.find((name) => path === `/${name}`);
        if (asset !== undefined) {
          response.setHeader('Content-Type', 'image/svg+xml');
          response.end(readFileSync(here(`privacy/${asset}`)));
          return;
        }
        const page = privacyPages.find((entry) => entry.path === path);
        if (page === undefined) {
          next();
          return;
        }
        response.setHeader('Content-Type', 'text/html; charset=utf-8');
        response.end(readFileSync(here(page.fileName)));
      });
    },
    generateBundle() {
      for (const page of privacyPages) {
        this.emitFile({
          type: 'asset',
          fileName: page.fileName,
          source: readFileSync(here(page.fileName), 'utf8'),
        });
      }
      for (const name of privacyAssets) {
        this.emitFile({
          type: 'asset',
          fileName: `privacy/${name}`,
          source: readFileSync(here(`privacy/${name}`), 'utf8'),
        });
      }
    },
  };
}

/**
 * The app at `/de/` and `/ko/` (06-web 5.4): the built index.html again, with the language's lang,
 * title, description and canonical address, and `<base href="../">` so its relative addresses
 * still reach the site's root. The dev server gives the same page for those paths (the SPA
 * fallback answers them with index.html; this changes it the same way). The texts are in
 * site-languages.ts.
 */
function languagePages(): Plugin {
  let outDir = '';
  return {
    name: 'ariadne-nsd-language-pages',
    configResolved(config) {
      outDir = join(config.root, config.build.outDir);
    },
    transformIndexHtml(html, context) {
      const language =
        context.server === undefined
          ? undefined
          : languageOfPath((context.originalUrl ?? context.path).split('?')[0] ?? '');
      return language === undefined ? html : languagePage(html, language);
    },
    writeBundle() {
      const english = readFileSync(join(outDir, 'index.html'), 'utf8');
      for (const language of pageLanguages) {
        mkdirSync(join(outDir, language.lang), { recursive: true });
        writeFileSync(join(outDir, language.lang, 'index.html'), languagePage(english, language));
      }
    },
  };
}

/**
 * The gallery on the dev server only (06-web 5.1): `/gallery/` answers from the gallery app's
 * built dist/, as it does on the site, so the app's gallery link opens it. No effect on the build.
 */
function galleryDev(): Plugin {
  const dist = here('../gallery/dist');
  return {
    name: 'ariadne-nsd-gallery-dev',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/gallery', (request, response, next) => {
        const path = request.url ?? '/';
        // A folder without its closing slash would resolve the page's relative links wrongly.
        const original = request.originalUrl ?? `/gallery${path}`;
        const [pathname = '', query = ''] = original.split('?');
        if (!pathname.endsWith('/') && extname(pathname) === '') {
          response.statusCode = 302;
          response.setHeader('Location', `${pathname}/${query === '' ? '' : `?${query}`}`);
          response.end();
          return;
        }
        const answer = galleryAnswer(dist, path);
        if (answer === null) {
          next();
          return;
        }
        response.statusCode = answer.status;
        response.setHeader('Content-Type', answer.type);
        response.end(answer.body);
      });
    },
  };
}

export default defineConfig({
  // Relative asset paths, so the build works under /AriadneNSD/app/ on GitHub Pages (DR-0013).
  base: './',
  plugins: [react(), guideForAi(), privacy(), galleryDev(), languagePages()],
  build: {
    outDir: 'dist',
    // Source maps only for measuring the browser tests' coverage (`pnpm e2e:coverage`).
    sourcemap: process.env.E2E_COVERAGE !== undefined,
    rolldownOptions: {
      output: {
        codeSplitting: {
          // Only what `firstScreenChunk` names, not what those modules import (the subsetter).
          includeDependenciesRecursively: false,
          groups: [{ name: firstScreenChunk, debugName: 'first screen' }],
        },
      },
    },
  },
});
