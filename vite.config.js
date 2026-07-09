import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/focus8API': {
        target: 'http://172.16.0.237',
        changeOrigin: true,
        rewrite: (path) => path,
      },
    },
  },
})
