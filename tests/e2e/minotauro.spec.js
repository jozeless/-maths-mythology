import { expect, test } from '@playwright/test';

const comparisonName = /^\d+ \? \d+$/;
const operators = (page) => page.getByRole('group', { name: comparisonName });
const progress = (page) => page.locator('[data-progress]');
const next = (page) => page.getByRole('button', { name: 'Siguiente' });
const names = { '>': 'Mayor que', '<': 'Menor que', '=': 'Igual a' };

async function readComparison(page, digits) {
  const values = await page.locator('.comparison .number-slot').allTextContents();
  expect(values).toHaveLength(2);
  const pattern = new RegExp(`^[1-9]\\d{${digits - 1}}$`);
  for (const value of values) expect(value).toMatch(pattern);
  const [left, right] = values.map(Number);
  const sign = left === right ? '=' : left > right ? '>' : '<';
  return { sign, description: `${left} es ${names[sign].toLowerCase()} ${right}` };
}

async function playToVictory(page, digits) {
  for (let score = 1; score <= 5; score++) {
    const { sign } = await readComparison(page, digits);
    await operators(page).getByRole('button', { name: names[sign], exact: true }).click();
    await expect(progress(page)).toContainText(`Aciertos: ${score}/5`);
    if (score < 5) await next(page).click();
  }
}

test('explains all three comparisons, rejects duplicates, and resets on a level change', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto('/#/minotauro');
  const seen = new Set();
  for (const score of [1, 1, 2]) {
    const { sign, description } = await readComparison(page, 1);
    seen.add(sign);
    const takeCorrect = seen.size !== 2;
    const choice = takeCorrect ? sign : Object.keys(names).find((candidate) => candidate !== sign);
    const button = operators(page).getByRole('button', { name: names[choice], exact: true });
    const prompt = await page.getByRole('heading', { name: comparisonName }).innerText();
    await button.press('Enter');
    await button.dispatchEvent('click');
    await expect(page.getByText(`${takeCorrect ? '¡Muy bien!' : '¡Buen intento!'} ${description}`, { exact: true })).toBeVisible();
    await expect(progress(page)).toHaveText(`Aciertos: ${score}/5`);
    await expect(operators(page).locator('button:disabled')).toHaveCount(3);
    await expect(page.getByRole('heading', { name: comparisonName })).toHaveText(prompt);
    await expect(next(page)).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: comparisonName })).toBeFocused();
    await expect(page.getByRole('heading', { name: comparisonName })).not.toHaveText(prompt);
  }
  expect([...seen].sort()).toEqual(['<', '=', '>']);
  await page.getByText('Medio', { exact: true }).click();
  await readComparison(page, 2);
  await expect(progress(page)).toHaveText('Aciertos: 0/5');
  await expect(next(page)).toBeHidden();
  expect(errors).toEqual([]);
});

for (const [level, digits, metal, totals] of [
  ['Fácil', 1, 'Bronce', ['2', '0', '0']],
  ['Medio', 2, 'Plata', ['0', '1', '0']],
  ['Difícil', 3, 'Oro', ['0', '0', '1']],
]) {
  test(`awards the ${metal} axe after five correct answers and persists it`, async ({ page }) => {
    await page.goto('/#/minotauro');
    await page.getByText(level, { exact: true }).click();
    await playToVictory(page, digits);
    await expect(progress(page)).toContainText(`Hacha del Minotauro · ${metal}`);
    await expect(next(page)).toBeHidden();
    await expect(operators(page).locator('button:disabled')).toHaveCount(3);
    const restart = page.getByRole('button', { name: 'Nueva partida' });
    await expect(restart).toBeFocused();
    if (digits === 1) {
      await restart.click();
      await expect(progress(page)).toHaveText('Aciertos: 0/5');
      await expect(operators(page).locator('button:enabled')).toHaveCount(3);
      await playToVictory(page, digits);
    }

    await page.getByRole('link', { name: 'Volver al menú' }).click();
    await page.getByRole('link', { name: 'Mis medallas' }).click();
    await page.reload();
    await expect(page.getByRole('row', { name: /Minotauro/ }).getByRole('cell')).toHaveText(totals);
    await expect(page.getByRole('row', { name: /Total/ }).getByRole('cell')).toHaveText(totals);
  });
}
