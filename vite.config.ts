import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// The prerender pass (`vite build --ssr src/prerender.tsx`) only needs the
// markup. Stylesheets are already emitted by the client build, so the SSR
// build swaps every CSS import for an empty module instead of running
// PostCSS/Tailwind a second time.
const EMPTY_CSS_ID = '\0prerender-empty-css'
const skipCssForPrerender: Plugin = {
  name: 'skip-css-for-prerender',
  enforce: 'pre',
  resolveId(source) {
    return source.endsWith('.css') ? EMPTY_CSS_ID : null
  },
  load(id) {
    return id === EMPTY_CSS_ID ? 'export default ""' : null
  },
}

// https://vite.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), ...(isSsrBuild ? [skipCssForPrerender] : [])],
}))
