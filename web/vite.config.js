import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],

  resolve: {
    alias: {
      // Allow `@/` imports from the src directory
      '@': path.resolve(__dirname, './src'),
    },
  },

server: {
  host: '0.0.0.0',
  port: 5173,
  // Allow any Host header — required for ngrok tunnels and LAN access
  allowedHosts: true,

  proxy: {
    '/api': {
      target: 'http://localhost:5000',
      changeOrigin: true,
      secure: false,
      // Forward the ngrok-skip-browser-warning header so ngrok
      // doesn't intercept JSON responses with its warning page
      headers: { 'ngrok-skip-browser-warning': 'true' },
    },
    '/uploads': {
      target: 'http://localhost:5000',
      changeOrigin: true,
      secure: false,
    },
    '/socket.io': {
      target: 'http://localhost:5000',
      changeOrigin: true,
      secure: false,
      ws: true,
    },
  },
},

  build: {
    // Split vendor chunks for better caching
    rollupOptions: {
      output: {
        manualChunks: {
          react:   ['react', 'react-dom'],
          router:  ['react-router-dom'],
          motion:  ['framer-motion'],
          icons:   ['react-icons'],
          socket:  ['socket.io-client'],
          forms:   ['react-hook-form', '@hookform/resolvers', 'zod'],
        },
      },
    },
  },
});
