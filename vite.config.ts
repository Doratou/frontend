import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [
    react({ compiler: { compilationMode: 'annotation' } }),
    tailwindcss(),
  ],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: { port: 3001, strictPort: true },
  build: {
    rolldownOptions: {
      onwarn(warning, defaultHandler) {
        if (
          warning.code === 'MODULE_LEVEL_DIRECTIVE' &&
          warning.id?.includes('react-compiler-runtime')
        ) {
          return;
        }
        defaultHandler(warning);
      },
      output: {
        manualChunks(id: string) {
          if (!id.includes('node_modules')) return undefined;
          if (
            /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id)
          ) {
            return 'react-vendor';
          }
          if (
            id.includes('react-router') ||
            id.includes('@tanstack/react-query')
          ) {
            return 'router-query';
          }
          if (id.includes('@base-ui') || id.includes('lucide-react')) {
            return 'ui-vendor';
          }
          if (/[\\/]node_modules[\\/](zod|axios|zustand)[\\/]/.test(id)) {
            return 'data-vendor';
          }
          if (/[\\/]node_modules[\\/]zrender[\\/]/.test(id)) {
            return 'zrender';
          }
          return undefined;
        },
      },
    },
  },
});
