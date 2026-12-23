import { defineConfig, devices } from '@playwright/test';

const DEMO_PORT = Number(process.env.DEMO_PORT ?? 4173);
const DEMO_URL = `http://127.0.0.1:${DEMO_PORT}`;

export default defineConfig({
  testDir: '.',
  testMatch: 'project-config.spec.ts',
  reporter: [['list'], ['./project-metadata.reporter.ts']],
  projects: [
    {
      name: 'local-app',
      use: { ...devices['Desktop Chrome'], baseURL: DEMO_URL },
      workers: 2,
      webServer: {
        command: 'node ../../demo-app/server.mjs',
        url: `${DEMO_URL}/api/health`,
        reuseExistingServer: true,
        stdout: 'ignore',
        stderr: 'pipe',
        env: { DEMO_PORT: String(DEMO_PORT) },
      },
    },
    {
      name: 'no-server',
      default: false, // 1.64.0: skipped unless explicitly selected with --project=no-server or --project="*"
      workers: 1,
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
