import { challenges, difficulties } from './data.js';
import { medalTotals } from './medals.js';
import { arithmeticExercise } from './medusa-view.js';
import { comparisonExercise } from './minotauro-view.js';
import { countingExercise } from './polifemo-view.js';

const backLink = '<a class="back control" href="#/">Volver al menú</a>';

const scenery = {
  polifemo: 'polifemo-cueva',
  medusa: 'medusa-templo',
  minotauro: 'minotauro-laberinto',
};

function artworkUrl(name) {
  return `${import.meta.env.BASE_URL}assets/${name}.png`;
}

export function menuView() {
  const cards = challenges.map(({ id, name }) => `
    <a class="card ${id}" href="#/${id}">
      <span class="card-art">
        <img src="${artworkUrl(id)}" alt="">
      </span>
      <span>${name}</span>
    </a>`).join('');

  return `
    <section class="menu">
      <h1 tabindex="-1">Maths <span>Mythology</span></h1>
      <div class="cards">${cards}</div>
      <a class="control medals-link" href="#/medallas">Mis medallas</a>
    </section>`;
}

export function medalsView(earned) {
  const totals = medalTotals(earned);
  const rows = challenges.map(({ id, name, medal, symbol }) => `
    <tr>
      <th scope="row">
        <span class="medal-symbol" aria-hidden="true">${symbol}</span>
        ${name}
        <small>${medal}</small>
      </th>
      ${difficulties.map((difficulty) => `<td>${earned[id][difficulty.id]}</td>`).join('')}
    </tr>`).join('');

  return `
    <section class="medals">
      <h1 tabindex="-1">Mis medallas</h1>
      <table class="medal-table" aria-label="Medallas ganadas">
        <thead>
          <tr>
            <th scope="col">Personaje</th>
            ${difficulties.map(({ id, metal }) => `<th scope="col" class="metal-${id}">${metal}</th>`).join('')}
          </tr>
        </thead>
        <tbody>${rows}</tbody>
        <tfoot>
          <tr>
            <th scope="row">Total</th>
            ${difficulties.map(({ id }) => `<td>${totals[id]}</td>`).join('')}
          </tr>
        </tfoot>
      </table>
      ${backLink}
    </section>`;
}

const exercises = {
  polifemo: countingExercise,
  medusa: arithmeticExercise,
  minotauro: comparisonExercise,
};

export function challengeView({ id, name, title }) {
  return `
    <section class="challenge ${id}" aria-label="${name}">
      <h1 tabindex="-1">${title}</h1>
      <fieldset class="choices difficulty">
        <legend class="sr-only">Dificultad</legend>
        ${difficulties.map(({ id: level, label }, index) => `
          <label>
            <input class="sr-only" type="radio" name="difficulty" value="${level}" ${index === 0 ? 'checked' : ''}>
            <span class="control">${label}</span>
          </label>`).join('')}
      </fieldset>
      <div class="game-progress">
        <p data-progress tabindex="-1" role="status" aria-atomic="true"></p>
        <button type="button" class="control" data-new-game hidden>Nueva partida</button>
      </div>
      <div class="challenge-board">
        <div class="exercise">${exercises[id]}</div>
        <div class="character">
          <div class="scene">
            <img class="scene-background" src="${artworkUrl(scenery[id])}" alt="">
            <img class="scene-sprite" src="${artworkUrl(id)}" alt="${name}">
          </div>
          <p aria-hidden="true">${name}</p>
        </div>
      </div>
      ${backLink}
    </section>`;
}
