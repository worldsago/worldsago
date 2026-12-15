// Written by Radical Assay from the path "Check how sure a T. rex fact is", explored on 2026-12-14 at http://127.0.0.1:8137.
// It replays what was done then, on the data the application had: keep it, change it or delete it.
import { expect, test } from '@playwright/test';
import { openMenu, showAnimal } from '../open';

const BASE = process.env.E2E_BASE_URL ?? 'http://127.0.0.1:8137';

test('Check how sure a T. rex fact is', async ({ page }) => {
  await page.goto(`${BASE}/`);
  await openMenu(page);
  await expect(
    page.getByRole('heading', { name: 'Hell Creek', exact: true }).first(),
  ).toBeVisible();
  await showAnimal(page, 'Tyranozaur 12 m · ok. 8–9 t', true);
  await expect(
    page.getByRole('heading', { name: 'Hell Creek', exact: true }).first(),
  ).toBeVisible();
  await expect(page.getByText('Tyrannosaurus rex').first()).toBeVisible();
  await showAnimal(page, 'Tyranozaur 12 m · ok. 8–9 t', true);
  await page.getByRole('button', { name: 'Wargi', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Hell Creek', exact: true }).first(),
  ).toBeVisible();
  await expect(page.getByText('Prawdopodobne (wnioskowanie)').first()).toBeVisible();
  await page.getByRole('button', { name: 'Jak mógł brzmieć?', exact: true }).click();
  await expect(
    page.getByText('Hipoteza: niskie dudnienie z zamkniętym pyskiem').first(),
  ).toBeVisible();
});
