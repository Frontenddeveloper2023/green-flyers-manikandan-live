import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const proxyConfig = {};

  if (env.VITE_BACKEND_URL) {
    proxyConfig[env.VITE_BACKEND_URL] = {
      target: env.VITE_DOMAIN_URL,
      changeOrigin: true,
      secure: false,
      cookieDomainRewrite: "localhost"
    };
  }

  return {
    plugins: [react(), tailwindcss()],
    base: env.VITE_BASE_URL || '/',
    server: {
      proxy: proxyConfig
    },
    build: {
      // Disable preloading of dynamic chunks to prevent fetching unused react-icons packs on startup
      modulePreload: false,
      // Inline assets smaller than 4KB as base64 (reduces HTTP requests)
      assetsInlineLimit: 4096,
      // Split CSS per-route so landing page doesn't load dashboard CSS
      cssCodeSplit: true,
      // Skip compressed size reporting to speed up builds
      reportCompressedSize: false,
      // Raise chunk size warning threshold
      // CKEditor (vendor-editor) is ~1.3 MB and admin-only — that's acceptable
      chunkSizeWarningLimit: 1500,
      rollupOptions: {
        output: {
          // Clean, readable chunk names
          chunkFileNames: 'assets/[name]-[hash].js',
          entryFileNames: 'assets/[name]-[hash].js',
          assetFileNames: 'assets/[name]-[hash].[ext]',
          manualChunks(id) {
            if (id.includes("node_modules")) {
              // 1. CKEditor (Admin only — AdminNotification.jsx)
              if (id.includes("@ckeditor")) return "vendor-editor";

              // 2. Leaflet maps (Dashboard/Admin only)
              if (id.includes("leaflet")) return "vendor-maps";

              // 3. Charts (Dashboard only)
              if (id.includes("chart.js") || id.includes("react-chartjs")) return "vendor-charts";

              // 4. Dashboard-only data utilities
              if (id.includes("xlsx") || id.includes("papaparse") || id.includes("@turf")) {
                return "vendor-dashboard-utils";
              }

              // 5. FontAwesome icon packs (large — split from core)
              if (id.includes("free-solid-svg-icons")) return "vendor-icons-solid";
              if (id.includes("free-regular-svg-icons")) return "vendor-icons-regular";
              if (id.includes("free-brands-svg-icons")) return "vendor-icons-brands";

              // 6. FontAwesome core + react-fontawesome
              if (id.includes("fortawesome")) return "vendor-icons-core";

              // 8. Framer Motion
              if (id.includes("framer-motion")) return "vendor-framer";

              // 9. SweetAlert2
              if (id.includes("sweetalert2")) return "vendor-sweetalert";

              // 10. Bootstrap (CSS framework)
              if (id.includes("bootstrap")) return "vendor-bootstrap";

              // 11. AOS scroll animations
              if (id.includes("/aos/")) return "vendor-aos";

              // 12. Axios + Redux (small but shared everywhere)
              if (id.includes("axios") || id.includes("@reduxjs") || id.includes("react-redux") || id.includes("immer")) {
                return "vendor-state";
              }

              // 13. React core runtime
              if (
                id.includes("/react/") ||
                id.includes("\\react\\") ||
                id.includes("react-dom") ||
                id.includes("react-router") ||
                id.includes("scheduler")
              ) {
                return "vendor-react";
              }
            }
          },
        },
      },
    },
  }
})
