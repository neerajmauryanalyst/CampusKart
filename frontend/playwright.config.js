import { defineConfig } from "@playwright/test";
const python = process.env.TEST_PYTHON || "python";
export default defineConfig({
  testDir: "./e2e",
  timeout: 60000,
  use: { baseURL: "http://127.0.0.1:5182" },
  webServer: [
    {
      command:
        python +
        " -m alembic upgrade head && " +
        python +
        " -m uvicorn app.main:app --port 8012",
      cwd: "../backend",
      env: {
        APP_ENV: "development",
        DATABASE_URL: "sqlite:///./e2e.db",
        SEED_DEMO: "true",
        CAMPUS_DOMAIN: "",
        GEMINI_API_KEY: "",
        CLOUDINARY_URL: "",
      },
      url: "http://127.0.0.1:8012/api/health",
    },
    {
      command:
        "node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5182 --strictPort --bypass-lock",
      env: { API_TARGET: "http://127.0.0.1:8012" },
      url: "http://127.0.0.1:5182",
    },
  ],
});
