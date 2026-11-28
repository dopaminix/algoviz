import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// GitHub Pages serves a project site under /<repo>/. BASE_PATH overrides it
// (for example BASE_PATH=/ for a custom domain).
export default defineConfig({
  base: process.env.BASE_PATH ?? '/algoviz/',
  plugins: [react(), tailwindcss()],
  test: {
    include: ['src/**/*.test.js'],
  },
});
