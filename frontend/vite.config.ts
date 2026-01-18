import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    watch: {
      usePolling: true, // Required for Docker on Windows/macOS to see file changes
      interval: 100,    // Optional: check every 100ms
    },
    host: true, // Listen on all network interfaces
    port: 5173,
    hmr: {
      // Sometimes Vite tries to connect HMR via an internal Docker IP.
      // Forcing localhost ensures the browser connects via the forwarded port.
      clientPort: 5173,
    },
  }
})



