type Manifest = {
  readonly version: string;
  readonly minAppVersion: string;
  readonly [key: string]: unknown;
};

export const paths: {
  readonly manifest: string;
  readonly packageJson: string;
  readonly topManifest: string;
  readonly versions: string;
};
export function isPluginVersion(version: string): boolean;
export function withVersion(
  versions: Readonly<Record<string, string>>,
  version: string,
  minAppVersion: string,
): Record<string, string>;
export function jsonText(value: unknown): string;
export function readJson(path: string): unknown;
export function setVersion(version: string): void;
export function syncTop(manifest?: Manifest): void;
