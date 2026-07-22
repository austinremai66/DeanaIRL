import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // The React dev server runs on :5173 and Django runs on :8000 -- two
    // different origins, which browsers normally block via CORS. Rather
    // than adding a CORS-handling package to Django, we proxy any request
    // the frontend makes to /api/* straight through to Django. From the
    // browser's point of view every request still goes to :5173, so there's
    // no cross-origin request at all and nothing extra to configure on the
    // Django side. This only affects `npm run dev` -- it has no bearing on
    // how the Django server itself is configured or run.
    proxy: {
      '/api': 'http://127.0.0.1:8000',
    },
  },
})
