import { defineConfig } from 'vite';

export default defineConfig({
  root: 'www',         // 👈 Tells Vite to start from www folder
  build: {
    outDir: '../dist', // 👈 Puts the build output in dist folder
  },
});