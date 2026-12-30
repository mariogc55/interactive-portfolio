import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/performance/**/*.test.{ts,tsx}'],
    testTimeout: 75_000,
    exclude: ['node_modules', 'dist'],
  },
});
