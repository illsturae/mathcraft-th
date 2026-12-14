import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

const HOME_EXCLUDES = [
  '**/node_modules/**',
  '**/dist/**',
  '**/e2e/**',
  '**/playwright-report/**',
  '**/test-results/**',
  '**/.git/**',
  '**/.agents/**',
  '**/.android/**',
  '**/.cache/**',
  '**/.config/**',
  '**/.dotnet/**',
  '**/.gemini/**',
  '**/.gnupg/**',
  '**/.gradle/**',
  '**/.local/**',
  '**/.mozilla/**',
  '**/.npm/**',
  '**/.pki/**',
  '**/.ssh/**',
  '**/.bash*',
  '**/.profile',
  '**/.sudo_as_admin_successful',
];

export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      ignored: HOME_EXCLUDES,
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    maxWorkers: 2,
    css: false,
    include: ['tests/**/*.test.{ts,tsx}', 'src/**/*.test.{ts,tsx}'],
    exclude: HOME_EXCLUDES,
  },
});
