import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Forward API and upload requests to the Express server so the browser only
// talks to the Vite origin. This keeps the session cookie first-party no matter
// whether the page is opened on localhost, 127.0.0.1, or a LAN address.
const proxy = {
  '/api': {
    target: 'http://127.0.0.1:5000',
    changeOrigin: false,
  },
  '/uploads': {
    target: 'http://127.0.0.1:5000',
    changeOrigin: false,
  },
};

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
    proxy,
  },
  preview: {
    port: 4173,
    proxy,
  },
});
