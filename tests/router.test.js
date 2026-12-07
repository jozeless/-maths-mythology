import { deepEqual, equal } from 'node:assert/strict';
import { test } from 'node:test';
import { resolveRoute } from '../src/router.js';

test('resolves each challenge by its public route', () => {
  for (const [id, title] of [
    ['polifemo', 'Aprender los números'],
    ['medusa', 'Sumas y restas'],
    ['minotauro', 'Mayor, menor o igual'],
  ]) {
    const route = resolveRoute(`#/${id}`);
    equal(route.page, 'challenge');
    equal(route.challenge.id, id);
    equal(route.challenge.title, title);
  }
});

test('resolves the empty medals page', () => {
  deepEqual(resolveRoute('#/medallas'), { page: 'medals' });
});

test('opens the menu for empty, unknown and retired routes', () => {
  for (const hash of ['', '#/', '#/desconocido', '#/aventura/ciclope']) {
    deepEqual(resolveRoute(hash), { page: 'menu' });
  }
});
