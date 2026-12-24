import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    proxy: {
      '/api/v1/images': {
        target: 'http://localhost:8082',
        changeOrigin: true,
        secure: false,
      },
      '/api/v1': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false,
      }
    }
  }
});
