import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  // three.js is ~940 kB on its own; it is lazy-loaded, so the warning is noise.
  build: { chunkSizeWarningLimit: 1100 },
});
