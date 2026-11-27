/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Publicado en GitHub Pages bajo /arancel/
  base: process.env.GITHUB_PAGES ? '/arancel/' : '/',
  plugins: [react()],
  test: { environment: 'node' },
});
