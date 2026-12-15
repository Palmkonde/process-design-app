import { defineConfig } from "@playwright/test";

// Port is overridable so parallel worktrees do not collide.
const port = Number(process.env.PLAYWRIGHT_PORT ?? 3200);

export default defineConfig({
  testDir: "./tests",
  use: {
    baseURL: `http://localhost:${port}`,
    browserName: "chromium",
    // On NixOS the downloaded browser cannot run; point this at a Nix-built chromium.
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined },
  },
  webServer: {
    command: `npx next dev -p ${port}`,
    url: `http://localhost:${port}`,
    // Never attach to a stale server: it may serve another worktree's code.
    reuseExistingServer: false,
  },
});
