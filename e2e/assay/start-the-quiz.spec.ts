// Written by Radical Assay from the path "Start the quiz", explored on 2026-12-14 at http://127.0.0.1:8137.
// It replays what was done then, on the data the application had: keep it, change it or delete it.
import { expect, test } from '@playwright/test';
import { openMenu } from '../open';

const BASE = process.env.E2E_BASE_URL ?? 'http://127.0.0.1:8137';

test('Start the quiz', async ({ page }) => {
  await page.goto(`${BASE}/`);
  await openMenu(page);
  await expect(
    page.getByRole('heading', { name: 'Hell Creek', exact: true }).first(),
  ).toBeVisible();
  await openMenu(page);
  await page.getByRole('button', { name: 'Quiz', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Hell Creek', exact: true }).first(),
  ).toBeVisible();
  await expect(page.getByText('Pytanie 1 z 6').first()).toBeVisible();
  await page.getByRole('button', { name: 'Zamknij', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Hell Creek', exact: true }).first(),
  ).toBeVisible();
});
