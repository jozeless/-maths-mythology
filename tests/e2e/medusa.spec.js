import { expect, test } from '@playwright/test';

const progress = (page) => page.locator('[data-progress]');
const story = (page) => page.getByRole('heading', { name: /^Medusa tiene/ });
const choices = (page) => page.getByRole('group', { name: /^Medusa tiene/ });
const next = (page) => page.getByRole('button', { name: 'Siguiente' });

async function readOperation(page, digits) {
  const text = await page.locator('.medusa-operation').textContent();
  const pattern = new RegExp(`^([0-9]{${digits}}) ([+−]) ([0-9]{${digits}}) = \\?$`);
  expect(text).toMatch(pattern);
  const [, left, operator, right] = pattern.exec(text);
  await expect(story(page)).toContainText(`Medusa tiene ${left}`);
  await expect(story(page)).toContainText(operator === '+' ? `le crecen ${right} más` : `pierde ${right}`);
  const answer = String(operator === '+' ? Number(left) + Number(right) : Number(left) - Number(right));
  return { operator, answer };
}

async function playToVictory(page, digits) {
  for (let score = 1; score <= 5; score++) {
    const { answer } = await readOperation(page, digits);
    await choices(page).getByRole('button', { name: answer, exact: true }).click();
    await expect(progress(page)).toContainText(`Aciertos: ${score}/5`);
    if (score < 5) await next(page).click();
  }
}

test('checks answers once, advances with the keyboard, and resets on a level change', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.location().url + ' ' + message.text());
  });
  await page.goto('/#/medusa');
  const first = await readOperation(page, 1);
  const buttons = choices(page).getByRole('button');
  const values = await buttons.allTextContents();
  expect(values).toHaveLength(3);
  expect(new Set(values).size).toBe(3);
  expect(values).toContain(first.answer);
  await choices(page).getByRole('button', { name: values.find((value) => value !== first.answer), exact: true }).click();
  await expect(page.getByText(`¡Buen intento! La respuesta correcta es ${first.answer}.`)).toBeVisible();
  await expect(progress(page)).toHaveText('Aciertos: 0/5');
  await expect(choices(page).locator('button:disabled')).toHaveCount(3);
  expect((await readOperation(page, 1)).operator).toBe(first.operator);

  await expect(next(page)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(story(page)).toBeFocused();
  const second = await readOperation(page, 1);
  expect(second.operator).not.toBe(first.operator);
  const correct = choices(page).getByRole('button', { name: second.answer, exact: true });
  await correct.press('Enter');
  await correct.dispatchEvent('click');
  await expect(progress(page)).toHaveText('Aciertos: 1/5');
  await expect(page.getByText('¡Muy bien!', { exact: true })).toBeVisible();
  await page.getByText('Medio', { exact: true }).click();
  await readOperation(page, 2);
  await expect(progress(page)).toHaveText('Aciertos: 0/5');
  await expect(next(page)).toBeHidden();
  expect(errors).toEqual([]);
});

for (const [level, digits, metal, totals] of [
  ['Fácil', 1, 'Bronce', ['2', '0', '0']],
  ['Medio', 2, 'Plata', ['0', '1', '0']],
  ['Difícil', 3, 'Oro', ['0', '0', '1']],
]) {
  test(`awards the ${metal} shield at five correct answers and persists it`, async ({ page }) => {
    await page.goto('/#/medusa');
    await page.getByText(level, { exact: true }).click();
    await playToVictory(page, digits);
    await expect(progress(page)).toContainText(`Escudo de Medusa · ${metal}`);
    await expect(next(page)).toBeHidden();
    await expect(choices(page).locator('button:disabled')).toHaveCount(3);
    const restart = page.getByRole('button', { name: 'Nueva partida' });
    await expect(restart).toBeFocused();
    if (digits === 1) {
      await restart.click();
      await expect(progress(page)).toHaveText('Aciertos: 0/5');
      await expect(choices(page).locator('button:enabled')).toHaveCount(3);
      await playToVictory(page, digits);
    }

    await page.getByRole('link', { name: 'Volver al menú' }).click();
    await page.getByRole('link', { name: 'Mis medallas' }).click();
    await page.reload();
    await expect(page.getByRole('row', { name: /Medusa/ }).getByRole('cell')).toHaveText(totals);
    await expect(page.getByRole('row', { name: /Total/ }).getByRole('cell')).toHaveText(totals);
  });
}

test.describe('mobile touch controls', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test('answers and advances in Difícil without horizontal overflow', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Medusa' }).tap();
    await page.getByText('Difícil', { exact: true }).tap();
    const { answer } = await readOperation(page, 3);
    const button = choices(page).getByRole('button', { name: answer, exact: true });
    expect((await button.boundingBox()).height).toBeGreaterThanOrEqual(48);
    await button.tap();
    await expect(progress(page)).toHaveText('Aciertos: 1/5');
    await next(page).tap();
    await expect(choices(page).locator('button:enabled')).toHaveCount(3);
    expect(await page.locator('body').evaluate((body) => body.scrollWidth)).toBe(390);
  });
});
