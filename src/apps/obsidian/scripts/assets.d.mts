import type { Plugin } from 'vite';

type Assets<T> = { readonly ttf: T; readonly subsetWasm: T; readonly screenWoff2: T };

export function assetFiles(): Assets<string>;
export function assetValues(): Assets<string>;
export function embeddedAssets(): Plugin;
