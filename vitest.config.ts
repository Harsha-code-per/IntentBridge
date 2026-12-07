// Unit, component and HTTP tests. Coverage thresholds are enforced so untested code fails CI.
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    include: ['tests/**/*.test.{ts,tsx}'],
    setupFiles: ['tests/setup.ts'],
    environment: 'node',
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      // Entry points, and the WebGL scene (jsdom has no WebGL): the e2e suite runs that one in
      // Chromium and checks the scene goes live; its shape maths is unit-tested in lifeline-path.
      exclude: [
        'src/server/main.ts',
        'src/client/main.tsx',
        'src/client/lib/lifeline-scene.ts',
        'src/**/*.d.ts',
      ],
      thresholds: { lines: 95, functions: 95, statements: 95, branches: 90 },
    },
  },
});
