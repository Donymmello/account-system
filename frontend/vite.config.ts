import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // 'true' expõe o servidor fora do container Docker; sem isto o Vite só
    // escuta em localhost dentro do container e o mapeamento de porta falha.
    host: true,
    port: 5173,
    proxy: {
      '/api': {
        // Local (npm run dev fora do Docker): backend em localhost:5000.
        // Docker Compose: backend é outro container, acessível pelo nome do serviço.
        target: process.env.VITE_API_PROXY_TARGET ?? 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
})
