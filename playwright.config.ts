import { defineConfig } from "@playwright/test";
export default defineConfig({
  webServer: {
    command: "npm run start -- -H 127.0.0.1 -p 3131",
    url: "http://127.0.0.1:3131",
  },
  use: { channel: "msedge", baseURL: "http://127.0.0.1:3131" },
  timeout: 70000,
  workers: 1,
});
