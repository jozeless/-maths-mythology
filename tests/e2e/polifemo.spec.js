import { expect, test } from '@playwright/test';

const promptText = '¿Cuántas ovejas tiene Polifemo?';
const options = (page) => page.getByRole('group', { name: promptText });
const flock = (page) => page.getByRole('list', { name: 'Ovejas de Polifemo' });
const progress = (page) => page.locator('[data-progress]');
const next = (page) => page.getByRole('button', { name: 'Siguiente' });

async function correctAnswer(page, groupSize) {
  return String(await flock(page).getByRole('listitem').count() * groupSize);
}

async function playToVictory(page, groupSize) {
  for (let count = 1; count <= 5; count++) {
    await options(page).getByRole('button', { name: await correctAnswer(page, groupSize), exact: true }).click();
    await expect(progress(page)).toContainText(`Aciertos: ${count}/5`);
    if (count < 5) await next(page).click();
  }
}

test('shows feedback, waits for Siguiente, and counts an answer just once', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto('/#/polifemo');
  const buttons = options(page).getByRole('button');
  const answer = await correctAnswer(page, 1);
  expect(Number(answer)).toBeGreaterThanOrEqual(1);
  expect(Number(answer)).toBeLessThanOrEqual(10);
  const initialOptions = await buttons.allTextContents();
  expect(new Set(initialOptions).size).toBe(3);
  const wrong = initialOptions.find((value) => value !== answer);
  await options(page).getByRole('button', { name: wrong, exact: true }).click();
  await expect(page.getByText(`¡Buen intento! La respuesta correcta es ${answer}.`)).toBeVisible();
  await expect(progress(page)).toHaveText('Aciertos: 0/5');
  await expect(buttons).toHaveText(initialOptions);
  await expect(options(page).locator('button:disabled')).toHaveCount(3);

  await next(page).press('Enter');
  await expect(page.getByRole('heading', { name: promptText })).toBeFocused();
  const correct = options(page).getByRole('button', { name: await correctAnswer(page, 1), exact: true });
  await correct.evaluate((button) => {
    button.click();
    button.click();
    button.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
  await expect(progress(page)).toHaveText('Aciertos: 1/5');
  await expect(page.getByText('¡Muy bien!', { exact: true })).toBeVisible();
  await expect(next(page)).toBeFocused();

  await page.getByText('Medio', { exact: true }).click();
  await expect(progress(page)).toHaveText('Aciertos: 0/5');
  await expect(flock(page).getByRole('listitem').first()).toHaveText('10 ovejas');
  await expect(next(page)).toBeHidden();
  expect(errors).toEqual([]);
});

for (const [level, metal, groupSize, totals] of [
  ['Fácil', 'Bronce', 1, ['2', '0', '0']],
  ['Medio', 'Plata', 10, ['0', '1', '0']],
  ['Difícil', 'Oro', 100, ['0', '0', '1']],
]) {
  test(`awards and persists the ${metal} medal through real answers`, async ({ page }) => {
    await page.goto('/#/polifemo');
    await page.getByText(level, { exact: true }).click();
    const groups = flock(page).getByRole('listitem');
    if (groupSize > 1) {
      expect(await groups.count()).toBeLessThanOrEqual(9);
      expect(await groups.allTextContents()).toEqual(Array(await groups.count()).fill(`${groupSize} ovejas`));
    }
    await playToVictory(page, groupSize);
    await expect(progress(page)).toContainText(`Ojo de Polifemo · ${metal}`);
    await expect(next(page)).toBeHidden();
    await expect(options(page).locator('button:disabled')).toHaveCount(3);
    const restart = page.getByRole('button', { name: 'Nueva partida' });
    await expect(restart).toBeFocused();
    if (level === 'Fácil') {
      await restart.click();
      await expect(progress(page)).toHaveText('Aciertos: 0/5');
      await expect(options(page).locator('button:enabled')).toHaveCount(3);
      await playToVictory(page, groupSize);
    }

    await page.getByRole('link', { name: 'Volver al menú' }).click();
    await page.getByRole('link', { name: 'Mis medallas' }).click();
    await page.reload();
    await expect(page.getByRole('row', { name: /Polifemo/ }).getByRole('cell')).toHaveText(totals);
    await expect(page.getByRole('row', { name: /Total/ }).getByRole('cell')).toHaveText(totals);
  });
}

test.describe('mobile touch controls', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('answers and advances in Difícil without horizontal overflow', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Polifemo' }).tap();
    await page.getByText('Difícil', { exact: true }).tap();
    const correct = options(page).getByRole('button', { name: await correctAnswer(page, 100), exact: true });
    expect((await correct.boundingBox()).height).toBeGreaterThanOrEqual(48);
    await correct.tap();
    await expect(progress(page)).toHaveText('Aciertos: 1/5');
    await next(page).tap();
    await expect(options(page).locator('button:enabled')).toHaveCount(3);
    expect(await page.locator('body').evaluate((body) => body.scrollWidth)).toBe(390);
  });
});
