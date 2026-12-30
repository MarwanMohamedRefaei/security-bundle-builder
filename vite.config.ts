import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

/** Shared by the dev server, the production build and Vitest. */
export default defineConfig({
  plugins: [react()],
  // Keep in step with `paths` in tsconfig.json.
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: { environment: 'jsdom', restoreMocks: true },
});
