import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ command, mode, isPreview }) => {
  const env = loadEnv(mode, import.meta.dirname, '')
  // Укажите только своё точное доменное имя из tailscale serve status
  // в app/.env.local, например TAILSCALE_HOST=my-pc.example-tailnet.ts.net
  const host = env.TAILSCALE_HOST?.trim()
  if (host && !/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+ts\.net$/i.test(host)) {
    throw new Error('TAILSCALE_HOST должен содержать точный домен .ts.net без https:// и слеша')
  }
  const allowedHosts = host ? [host] : []
  const proxy = {
    '/api': {
      target: 'http://127.0.0.1:8000',
      changeOrigin: true,
    },
  }

  return {
    plugins: [react()],
    // При локальном запуске / и Tailscale Serve; исходный base сохранён для сборки.
    base: command === 'build' || isPreview ? '/frontend-practice-02/' : '/',
    server: {
      host: '127.0.0.1',
      port: 5173,
      strictPort: true,
      allowedHosts,
      proxy,
    },
    preview: { allowedHosts, proxy },
  }
})
