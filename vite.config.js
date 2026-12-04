import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg"],
      manifest: {
        name: "عقار AI — مستشارك العقاري الذكي",
        short_name: "عقار AI",
        description: "منصة عقارية ذكية: بحث، تقييم، وتحليل بالذكاء الاصطناعي",
        theme_color: "#0c0a09",
        background_color: "#0c0a09",
        display: "standalone",
        orientation: "portrait",
        dir: "rtl",
        lang: "ar",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
    }),
  ],
});
