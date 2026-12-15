// Written by Radical Assay beside the tests of the paths it explored.
// Run: npx playwright test -c e2e/assay (E2E_BASE_URL: where the application runs).
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  use: { baseURL: process.env.E2E_BASE_URL },
});
