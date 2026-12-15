import { defineConfig } from '@playwright/test';

const url = process.env.E2E_BASE_URL ?? 'http://127.0.0.1:8137';
const site = 'http://127.0.0.1:8138';

/** Tests the static exports in out/ and site/out/: run `npm run build` and `npm run build:site` first. */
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
    // The report on how the site is read, from made-up logs.
    { name: 'report', testMatch: 'analytics.spec.ts' },
    // The site has no 3D scene, so its pages are opened on GitHub too.
    { name: 'site', testMatch: 'site.spec.ts', use: { baseURL: site } },
    {
      name: 'page',
      testIgnore: ['performance', 'structure', 'analytics', 'site'].map((of) => `${of}.spec.ts`),
    },
    { name: 'performance', testMatch: 'performance.spec.ts', dependencies: ['page', 'site'] },
  ],
  webServer: [
    { command: 'npm run preview', url, reuseExistingServer: true, stderr: 'ignore' },
    { command: 'npm run preview:site', url: site, reuseExistingServer: true, stderr: 'ignore' },
  ],
});
