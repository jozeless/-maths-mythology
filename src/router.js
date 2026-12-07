import { challenges } from './data.js';

export function resolveRoute(hash) {
  if (hash === '#/medallas') return { page: 'medals' };

  const challenge = challenges.find(({ id }) => hash === `#/${id}`);
  return challenge ? { page: 'challenge', challenge } : { page: 'menu' };
}
