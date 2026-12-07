export const countingExercise = `
  <ul class="flock" aria-label="Ovejas de Polifemo" role="list"></ul>
  <h2 class="count-prompt" id="count-prompt" tabindex="-1">¿Cuántas ovejas tiene Polifemo?</h2>
  <div class="count-options" role="group" aria-labelledby="count-prompt"></div>
  <p class="count-feedback" role="status" aria-atomic="true"></p>
  <button type="button" class="control count-next" hidden>Siguiente</button>`;

export function renderFlock(flock, { groupCount, groupSize }) {
  const tile = groupSize === 1
    ? '<li class="sheep-tile" role="listitem"><span class="sr-only">Oveja</span></li>'
    : `<li class="sheep-tile sheep-group" role="listitem">${groupSize}<span class="sr-only"> ovejas</span></li>`;
  flock.innerHTML = tile.repeat(groupCount);
}
