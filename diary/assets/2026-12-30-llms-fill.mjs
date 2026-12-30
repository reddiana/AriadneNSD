// Fills the guide template (src/apps/web/guide/llms.txt) as the build does and prints it, to attach
// it to a chat before the site has it.   node diary/assets/2026-12-30-llms-fill.mjs > out.txt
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
  const { fillGuide } = await server.ssrLoadModule("/src/files/llms-guide.ts");
  process.stdout.write(
    fillGuide(await readFile(join(web, "guide", "llms.txt"), "utf8")),
  );
} finally {
  await server.close();
}
