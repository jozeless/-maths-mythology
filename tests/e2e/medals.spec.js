import { expect, test } from '@playwright/test';

async function recordCorrectAnswers(page, count) {
  // Exercise the same entry point that future exercises will call.
  await page.evaluate(async (count) => {
    const { game } = await import('/src/main.js');
    const { gameId, correct } = game.getProgress();
    for (let offset = 1; offset <= count; offset++) {
      game.recordAnswer({ gameId, questionId: String(correct + offset), correct: true });
    }
  }, count);
}

function expectCounts(table, rowName, counts) {
  return expect(table.getByRole('row', { name: rowName }).getByRole('cell')).toHaveText(counts);
}

test('displays zero counts when starting fresh and fits the inventory on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/#/medallas');
  const table = page.getByRole('table', { name: 'Medallas ganadas' });
  for (const row of [/Polifemo/, /Medusa/, /Minotauro/, /Total/]) {
    await expectCounts(table, row, ['0', '0', '0']);
  }
  await expect(table.getByRole('columnheader')).toHaveText(['Personaje', 'Bronce', 'Plata', 'Oro']);
  expect(await page.locator('body').evaluate((body) => body.scrollWidth)).toBe(320);
});

test('updates progress, displays victory and retains the medal totals after reload', async ({ page }) => {
  await page.goto('/#/polifemo');
  const progress = page.locator('[data-progress]');
  await expect(progress).toHaveText('Aciertos: 0/5');
  await expect(page.getByRole('button', { name: 'Nueva partida' })).toBeHidden();
  await recordCorrectAnswers(page, 4);
  await expect(progress).toHaveText('Aciertos: 4/5');
  await expect(page.getByRole('button', { name: 'Nueva partida' })).toBeHidden();
  await recordCorrectAnswers(page, 1);
  await expect(progress).toHaveText(/5\/5.*¡Victoria!.*Ojo de Polifemo.*Bronce/);

  await page.getByRole('button', { name: 'Nueva partida' }).click();
  await expect(progress).toHaveText('Aciertos: 0/5');
  await recordCorrectAnswers(page, 5);
  await expect(progress).toHaveText(/5\/5.*Bronce/);
  await page.getByText('Medio', { exact: true }).click();
  await expect(progress).toHaveText('Aciertos: 0/5');
  await recordCorrectAnswers(page, 5);
  await expect(progress).toHaveText(/5\/5.*Plata/);

  await page.getByRole('link', { name: 'Volver al menú' }).click();
  await page.getByRole('link', { name: 'Medusa' }).click();
  await recordCorrectAnswers(page, 2);
  await expect(progress).toHaveText('Aciertos: 2/5');
  await page.getByText('Difícil', { exact: true }).click();
  await expect(progress).toHaveText('Aciertos: 0/5');
  await recordCorrectAnswers(page, 5);
  await expect(progress).toHaveText(/5\/5.*Escudo de Medusa.*Oro/);

  await page.getByRole('link', { name: 'Volver al menú' }).click();
  await page.getByRole('link', { name: 'Mis medallas' }).click();
  await page.reload();
  const table = page.getByRole('table', { name: 'Medallas ganadas' });
  await expectCounts(table, /Polifemo/, ['2', '1', '0']);
  await expectCounts(table, /Medusa/, ['0', '0', '1']);
  await expectCounts(table, /Minotauro/, ['0', '0', '0']);
  await expectCounts(table, /Total/, ['2', '1', '1']);
});
