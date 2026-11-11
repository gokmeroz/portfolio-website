// Runs after `vite build` and `vite build --ssr src/prerender.tsx`.
// Injects the server-rendered page into dist/index.html, then removes the
// temporary SSR bundle. The browser still mounts with createRoot (main.tsx),
// which replaces this markup — it is there for non-JS readers, not hydrated.
import { readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ssrDir = path.join(root, "dist-ssr");
const htmlPath = path.join(root, "dist", "index.html");
const MOUNT = '<div id="root"></div>';

const { render } = await import(pathToFileURL(path.join(ssrDir, "prerender.js")).href);
const html = await readFile(htmlPath, "utf8");
if (!html.includes(MOUNT)) {
  throw new Error(`prerender: ${MOUNT} not found in dist/index.html`);
}
const markup = render();
await writeFile(htmlPath, html.replace(MOUNT, () => `<div id="root">${markup}</div>`));
await rm(ssrDir, { recursive: true, force: true });
console.log(`prerender: wrote ${markup.length} characters of static markup`);
