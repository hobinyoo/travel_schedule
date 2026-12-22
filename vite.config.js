import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const page = (p) => fileURLToPath(new URL(p, import.meta.url));

// 페이지 두 개: / (크루즈), /nhatrang/ (나트랑 경비)
export default defineConfig({
  appType: "mpa",
  build: {
    rollupOptions: {
      input: { cruise: page("./index.html"), nhatrang: page("./nhatrang/index.html") },
    },
  },
});
