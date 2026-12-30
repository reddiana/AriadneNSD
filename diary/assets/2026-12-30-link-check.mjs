// Opens share links as the web app does (readShareLink, then parseModel) and says what is wrong.
// Each .txt file holds one link.   node diary/assets/2026-12-30-link-check.mjs <file.txt>...
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const web = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
  "src",
  "apps",
  "web",
);
const vite = await import(
  pathToFileURL(createRequire(join(web, "package.json")).resolve("vite")).href
);
const server = await vite.createServer({
  root: web,
  configFile: false,
  logLevel: "error",
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
  optimizeDeps: { noDiscovery: true, include: [] },
});
try {
  const core = await server.ssrLoadModule("@ariadne-nsd/core");
  const share = await server.ssrLoadModule("/src/files/share-link.ts");
  for (const file of process.argv.slice(2)) {
    const link = (await readFile(file, "utf8")).trim();
    const sha = createHash("sha256").update(link).digest("hex").slice(0, 16);
    const read = await share.readShareLink(
      new URL(link).hash.slice(1),
      share.browserDeflate(),
    );
    const parsed = read.ok
      ? core.parseModel(read.model, { locale: "ko" })
      : read;
    console.log(
      file,
      link.length,
      sha,
      parsed.ok ? "opens" : `FAILS ${parsed.reason}: ${parsed.detail}`,
    );
  }
} finally {
  await server.close();
}
