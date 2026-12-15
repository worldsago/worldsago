// Written by Radical Assay from the path "Set the scene", explored on 2026-12-14 at http://127.0.0.1:8137.
// It replays what was done then, on the data the application had: keep it, change it or delete it.
import { expect, test } from '@playwright/test';
import { openMenu, openSky, showAnimal } from '../open';

const BASE = process.env.E2E_BASE_URL ?? 'http://127.0.0.1:8137';

test('Set the scene', async ({ page }) => {
  await page.goto(`${BASE}/`);
  await openMenu(page);
  await expect(
    page.getByRole('heading', { name: 'Hell Creek', exact: true }).first(),
  ).toBeVisible();
  // The controls answer only once the scene has loaded and its loading screen is gone.
  await expect(page.locator('#load')).toHaveCount(0, { timeout: 30_000 });
  await openSky(page);
  await page.getByRole('slider', { name: 'Pora dnia 9:00', exact: true }).fill('22');
  await expect(page.getByText('22:00').first()).toBeVisible();
  await showAnimal(page, 'Ornitomim 4,5 m · ok. 150–300 kg', true);
  await expect(
    page.getByRole('heading', { name: 'Hell Creek', exact: true }).first(),
  ).toBeVisible();
  await expect(page.getByText('Ornithomimus sp. / Struthiomimus sedens').first()).toBeVisible();
});
