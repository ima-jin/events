import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // tsconfig keeps `jsx: preserve` for Next; vitest needs the automatic runtime for .tsx tests.
  esbuild: { jsx: 'automatic' },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      // @ima-jin/auth-client transitively imports 'next/headers' (getSession's
      // cookie read) — not resolvable under plain-Node vitest, only inside a
      // real Next.js runtime. See test/stubs/next-headers.ts.
      // Same reason for next/server (imported by @ima-jin/logger + @ima-jin/auth):
      // the extensionless subpath is only resolvable by Next's own bundler.
      'next/server': fileURLToPath(new URL('./node_modules/next/server.js', import.meta.url)),
      'next/headers': fileURLToPath(new URL('./test/stubs/next-headers.ts', import.meta.url)),
    },
  },
  test: {
    environment: 'node',
    setupFiles: ['./test/setup-env.ts'],
    // Component tests opt into jsdom per file with `// @vitest-environment jsdom`.
    include: ['**/__tests__/**/*.test.ts', '**/__tests__/**/*.test.tsx'],
    exclude: ['node_modules/**', '.next/**'],
    server: {
      // Otherwise vitest hands @ima-jin/auth-client's ESM import of
      // 'next/headers' straight to Node's own resolver, which bypasses
      // resolve.alias above and can't find it outside a real Next.js runtime.
      deps: { inline: [/@ima-jin\//] },
    },
    coverage: {
      // lcov is what SonarCloud ingests (sonar.javascript.lcov.reportPaths).
      provider: 'v8',
      reporter: ['text-summary', 'lcov'],
      reportsDirectory: 'coverage',
      include: ['app/**/*.ts', 'app/**/*.tsx', 'src/**/*.ts', 'src/**/*.tsx', 'src/**/*.mjs', 'scripts/**/*.mjs', 'scripts/**/*.ts', 'instrumentation.ts', 'ecosystem.config.cjs', 'scripts/ci-guard-db-pools.mjs', 'scripts/check-db-client-bundle.mjs'],
      exclude: [
        '**/__tests__/**',
        '**/*.test.ts',
        '**/*.test.tsx',
        '**/*.d.ts',
        '**/.next/**',
        '**/node_modules/**',
      ],
    },
  },
});
