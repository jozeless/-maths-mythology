import { expect, test } from '@playwright/test';

const scenes = [
  ['Polifemo', 'polifemo', 'polifemo-cueva', 1200, 1200],
  ['Medusa', 'medusa', 'medusa-templo', 1200, 1254],
  ['Minotauro', 'minotauro', 'minotauro-laberinto', 1254, 1200],
];

async function expectPng(image, filename, size) {
  await expect(image).toHaveAttribute('src', new RegExp(`/assets/${filename}\\.png$`));
  await expect.poll(() => image.evaluate(({ naturalWidth, naturalHeight }) => [naturalWidth, naturalHeight]))
    .toEqual([size, size]);
}

test('loads the original artwork and layers the complete sprite over each scene', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');

  for (const [name, id, background, spriteSize, backgroundSize] of scenes) {
    const card = page.getByRole('link', { name, exact: true });
    await expectPng(card.locator('img'), id, spriteSize);
    await card.click();
    const scene = page.locator('.scene');
    const sprite = scene.getByRole('img', { name, exact: true });
    await expectPng(scene.locator('.scene-background'), background, backgroundSize);
    await expectPng(sprite, id, spriteSize);
    await expect(sprite).toHaveCSS('object-fit', 'contain');
    await expect(sprite).toHaveCSS('image-rendering', 'pixelated');
    await expect(sprite).toHaveCSS('z-index', '1');
    const frame = await scene.boundingBox();
    const outline = await sprite.boundingBox();
    expect(frame.width).toBeCloseTo(frame.height, 0);
    expect(outline.x).toBeGreaterThan(frame.x);
    expect(outline.y).toBeGreaterThan(frame.y);
    expect(outline.x + outline.width).toBeLessThan(frame.x + frame.width);
    expect(outline.y + outline.height).toBeLessThan(frame.y + frame.height);
    await expect(page.locator('.question-options button').first()).toBeEnabled();
    await page.getByRole('link', { name: 'Volver al menú' }).click();
  }
  expect(errors).toEqual([]);
});
