// Written by Radical Assay from the path "Learn about a species", explored on 2026-12-14 at http://127.0.0.1:8137.
// It replays what was done then, on the data the application had: keep it, change it or delete it.
import { expect, test } from '@playwright/test';
import { openMenu, openSettings, showAnimal } from '../open';

const BASE = process.env.E2E_BASE_URL ?? 'http://127.0.0.1:8137';

test('Learn about a species', async ({ page }) => {
  await page.goto(`${BASE}/`);
  await openMenu(page);
  await expect(
    page.getByRole('heading', { name: 'Hell Creek', exact: true }).first(),
  ).toBeVisible();
  await showAnimal(page, 'Triceratops 8,5 m · ok. 6–12 t', true);
  await expect(
    page.getByRole('heading', { name: 'Hell Creek', exact: true }).first(),
  ).toBeVisible();
  await openSettings(page);
  await page.getByRole('button', { name: 'Etykiety', exact: true }).click();
  await page.getByRole('button', { name: 'Głowa', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Hell Creek', exact: true }).first(),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Rogi', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Hell Creek', exact: true }).first(),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Kryza', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Hell Creek', exact: true }).first(),
  ).toBeVisible();
  await expect(page.getByText('Udokumentowane skamieniałościami').first()).toBeVisible();
  await page.getByRole('button', { name: 'Jak mógł brzmieć?', exact: true }).click();
  await expect(
    page
      .getByText('Nie wiemy. Brak skamieniałych struktur, które pozwalałyby to odtworzyć.')
      .first(),
  ).toBeVisible();
});
