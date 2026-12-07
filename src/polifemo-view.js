import { questionControls } from './question.js';

export const countingExercise = `
  <ul class="flock" aria-label="Ovejas de Polifemo" role="list"></ul>
  <h2 class="question-prompt" id="question-prompt" tabindex="-1">¿Cuántas ovejas tiene Polifemo?</h2>
  ${questionControls}`;

export function renderFlock(exercise, { groupCount, groupSize }) {
  const tile = groupSize === 1
    ? '<li class="sheep-tile" role="listitem"><span class="sr-only">Oveja</span></li>'
    : `<li class="sheep-tile sheep-group" role="listitem">${groupSize}<span class="sr-only"> ovejas</span></li>`;
  exercise.querySelector('.flock').innerHTML = tile.repeat(groupCount);
}
