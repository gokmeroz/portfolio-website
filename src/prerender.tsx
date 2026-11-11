// Build-time entry only (see scripts/prerender.mjs) — never loaded in the
// browser. Renders the page to static HTML so crawlers and link scrapers that
// do not run JavaScript still receive the content.
import { renderToString } from "react-dom/server";
import App from "./App.tsx";

export function render(): string {
  return renderToString(<App />);
}
