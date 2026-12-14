import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';
import resolveFormHandler from './api/resolve-form.js';

function formResolverPlugin() {
  const mountMiddleware = (middlewares: {
    use: (path: string, handler: (req: unknown, res: unknown) => void) => void;
  }) => {
    middlewares.use('/api/resolve-form', (req, res) => {
      void resolveFormHandler(req, res);
    });
  };

  return {
    name: 'google-form-resolver',
    configureServer(server: {middlewares: Parameters<typeof mountMiddleware>[0]}) {
      mountMiddleware(server.middlewares);
    },
    configurePreviewServer(server: {middlewares: Parameters<typeof mountMiddleware>[0]}) {
      mountMiddleware(server.middlewares);
    },
  };
}

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [react(), tailwindcss(), formResolverPlugin()],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
  };
});
