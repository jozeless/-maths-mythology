import { expect, test } from '@playwright/test';

test('opens each challenge from the menu and displays its content', async ({ page }) => {
  await page.goto('/');
  const menuHeading = page.getByRole('heading', { name: 'Maths Mythology' });
  await expect(menuHeading).toBeVisible();

  for (const [name, title] of [
    ['Polifemo', 'Aprender los números'],
    ['Medusa', 'Sumas y restas'],
    ['Minotauro', 'Mayor, menor o igual'],
  ]) {
    await page.getByRole('link', { name }).click();
    await expect(page.getByRole('heading', { name: title })).toBeVisible();
    await expect(page.getByRole('img', { name: `Espacio para la imagen de ${name}` })).toBeVisible();

    const difficulty = page.getByRole('group', { name: 'Dificultad' });
    await expect(difficulty.getByRole('radio')).toHaveCount(3);
    await expect(difficulty.getByRole('radio', { name: 'Fácil' })).toBeChecked();
    await difficulty.getByText('Difícil', { exact: true }).click();
    await expect(difficulty.getByRole('radio', { name: 'Difícil' })).toBeChecked();

    if (name === 'Minotauro') {
      await expect(page.getByRole('heading', { name: /^\d+ \? \d+$/ })).toBeVisible();
      await expect(page.getByRole('group', { name: /^\d+ \? \d+$/ }).getByRole('button')).toHaveText(['>', '<', '=']);
    } else if (name === 'Polifemo') {
      await expect(page.getByRole('list', { name: 'Ovejas de Polifemo' })).toBeVisible();
      await expect(page.getByRole('group', { name: '¿Cuántas ovejas tiene Polifemo?' }).getByRole('button')).toHaveCount(3);
    } else {
      await expect(page.getByRole('heading', { name: /^Medusa tiene/ })).toBeVisible();
      await expect(page.getByRole('group', { name: /^Medusa tiene/ }).getByRole('button')).toHaveCount(3);
    }

    await page.getByRole('link', { name: 'Volver al menú' }).click();
    await expect(menuHeading).toBeFocused();
  }
});

test('reopens a challenge on reload and follows browser history', async ({ page }) => {
  const consoleErrors = [];
  page.on('pageerror', (error) => consoleErrors.push(error.message));
  await page.goto('/#/medusa');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Sumas y restas' })).toBeVisible();
  await page.getByRole('link', { name: 'Volver al menú' }).click();
  await page.getByRole('link', { name: 'Mis medallas' }).click();
  await expect(page.getByRole('heading', { name: 'Mis medallas' })).toBeFocused();
  await expect(page.getByRole('main').getByRole('link')).toHaveCount(1);
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'Maths Mythology' })).toBeVisible();
  await page.goForward();
  await expect(page.getByRole('heading', { name: 'Mis medallas' })).toBeVisible();
  expect(consoleErrors).toEqual([]);
});

test('supports keyboard navigation and maintains the desktop panel ratio', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Polifemo' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Aprender los números' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('radio', { name: 'Fácil' })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('radio', { name: 'Medio' })).toBeChecked();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('group', { name: '¿Cuántas ovejas tiene Polifemo?' }).getByRole('button').first()).toBeFocused();
  const exercise = await page.locator('.exercise').boundingBox();
  const character = await page.locator('.character').boundingBox();
  expect(exercise.width / (exercise.width + character.width)).toBeCloseTo(3 / 8, 2);
});

test.describe('mobile touch controls', () => {
  test.use({ viewport: { width: 320, height: 740 }, hasTouch: true, isMobile: true });

  test('stacks panels and selects the comparison operator without horizontal overflow', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Minotauro' }).tap();
    await page.getByText('Difícil', { exact: true }).tap();
    await expect(page.getByRole('radio', { name: 'Difícil' })).toBeChecked();
    const signs = page.getByRole('group', { name: /^\d+ \? \d+$/ });
    const sign = signs.getByRole('button', { name: 'Menor que' });
    expect((await sign.boundingBox()).height).toBeGreaterThanOrEqual(48);
    await sign.tap();
    await expect(sign).toBeDisabled();
    await page.getByRole('button', { name: 'Siguiente' }).tap();
    await expect(sign).toBeEnabled();
    const exercise = await page.locator('.exercise').boundingBox();
    const character = await page.locator('.character').boundingBox();
    expect(character.y).toBeGreaterThan(exercise.y);
    expect(await page.locator('body').evaluate((body) => body.scrollWidth)).toBe(320);
    await page.getByRole('link', { name: 'Volver al menú' }).tap();
    await expect(page.getByRole('heading', { name: 'Maths Mythology' })).toBeVisible();
  });
});
