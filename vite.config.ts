import { defineConfig } from "vite";

export default defineConfig({
  server: {
    port: 5173,
    proxy: {
      "/ws": { target: "ws://localhost:8080", ws: true },
      "/rooms": "http://localhost:8080",
    },
  },
  build: {
    outDir: "dist",
    target: "es2022",
    rolldownOptions: {
      output: {
        codeSplitting: {
          // Three.js (engine + examples) muda menos que o jogo: chunk separado fica em cache entre deploys
          groups: [{ name: "three", test: /node_modules[\\/]three/ }],
        },
      },
    },
  },
});
