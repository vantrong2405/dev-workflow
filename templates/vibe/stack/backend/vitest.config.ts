import { defineConfig } from 'vitest/config';

// Unit and integration tests live in test/, mirroring src/. E2E has its own config.
export default defineConfig({
  resolve: { tsconfigPaths: true }, // lets tests import '@/...' like the code does
  test: {
    globals: true,
    root: './',
    include: ['test/unit/**/*.spec.ts'],
    setupFiles: ['test/setup.ts'],
  },
});
