import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiTarget = env.VITE_API_TARGET || 'http://localhost:3000';

  return {
    base: env.VITE_BASE_PATH || '/',
    plugins: [react(), tailwindcss()],
    build: {
      rolldownOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return;
            if (id.includes('xlsx')) return 'vendor-xlsx';
            if (id.includes('recharts') || id.includes('d3-') || id.includes('victory-vendor')) {
              return 'vendor-charts';
            }
            if (id.includes('leaflet')) return 'vendor-map';
            if (id.includes('lottie')) return 'vendor-lottie';
            if (id.includes('lucide-react')) return 'vendor-icons';
            if (id.includes('react-select') || id.includes('@emotion')) return 'vendor-select';
            if (id.includes('zod') || id.includes('axios') || id.includes('react-toastify')) {
              return 'vendor-core';
            }
            if (
              id.includes('react-router') ||
              id.includes('react-dom') ||
              /[\\/]node_modules[\\/]react[\\/]/.test(id)
            ) {
              return 'vendor-react';
            }
          },
        },
      },
    },
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: apiTarget,
          changeOrigin: true,
          ws: true,
        },
      },
    },
  };
});
