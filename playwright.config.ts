import { defineConfig, devices } from "@playwright/test";

// E2E runs against a dev server with the fixture verifier (no AI tokens spent; a TEST MODE banner is shown).
// Uses the database in .env.local; scans land in the demo society, whose data is always reported as synthetic.
const PORT = 3100;
export default defineConfig({
  testDir: "e2e",
  timeout: 90_000,
  workers: 1,
  use: { baseURL: `http://localhost:${PORT}`, trace: "retain-on-failure" },
  projects: [
    { name: "mobile", use: { ...devices["Pixel 7"] }, testMatch: /collector|card/ },
    { name: "desktop", use: { ...devices["Desktop Chrome"] }, testIgnore: /collector|card/ },
  ],
  webServer: {
    command: `npx next dev -p ${PORT}`,
    url: `http://localhost:${PORT}/api/health`,
    reuseExistingServer: true,
    timeout: 180_000,
    env: { VLM_MODE: "fixture" },
  },
});
