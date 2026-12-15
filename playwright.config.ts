import { defineConfig } from '@playwright/test';

const url = process.env.E2E_BASE_URL ?? 'http://127.0.0.1:8137';

/** Tests the static export in out/: run `npm run build` first. */
export default defineConfig({
  testDir: 'e2e',
  timeout: 60_000,
  // Each page renders the whole 3D scene, so more at once only slow each other down.
  workers: 2,
  // The interface speaks the language of the browser; the tests read it in Polish.
  use: { baseURL: url, channel: 'chrome', locale: 'pl-PL' },
  // What a picture costs is measured alone, after everything else.
  // The rules of the code open no page: they are what runs on GitHub too (.github/workflows).
  projects: [
    { name: 'code', testMatch: 'structure.spec.ts' },
    { name: 'page', testIgnore: ['performance.spec.ts', 'structure.spec.ts'] },
    { name: 'performance', testMatch: 'performance.spec.ts', dependencies: ['page'] },
  ],
  webServer: { command: 'npm run preview', url, reuseExistingServer: true, stderr: 'ignore' },
});
