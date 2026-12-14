import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const HOME_WATCH_IGNORED = [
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
  '**/e2e/**',
  '**/playwright-report/**',
  '**/test-results/**',
];

export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    watch: {
      ignored: HOME_WATCH_IGNORED,
    },
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
    strictPort: true,
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vendor-react',
              test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/,
              priority: 30,
            },
            {
              name: 'vendor-katex',
              test: /node_modules[\\/]katex[\\/]/,
              priority: 20,
            },
            {
              name: 'vendor-icons',
              test: /node_modules[\\/]lucide-react[\\/]/,
              priority: 10,
            },
          ],
        },
      },
    },
  },
});
