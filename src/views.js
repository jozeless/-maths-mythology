import { challenges, difficulties } from './data.js';
import { medalTotals } from './medals.js';

const backLink = '<a class="back control" href="#/">Volver al menú</a>';

export function menuView() {
  const cards = challenges.map(({ id, name }) => `
    <a class="card ${id}" href="#/${id}">
      <span class="placeholder card-art" aria-hidden="true"></span>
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

const answerSlots = `
  <div class="answer-slots" role="group" aria-label="Espacio para tres respuestas">
    <span aria-hidden="true"></span>
    <span aria-hidden="true"></span>
    <span aria-hidden="true"></span>
  </div>`;

const exercises = {
  polifemo: `
    <div class="exercise-slot sheep-slot" role="img" aria-label="Espacio para ovejas"></div>
    <div class="exercise-slot" role="img" aria-label="Espacio para la pregunta">?</div>
    ${answerSlots}`,
  medusa: `
    <div class="exercise-slot" role="img" aria-label="Espacio para el enunciado matemático">?</div>
    ${answerSlots}`,
  minotauro: `
    <div class="comparison">
      <div class="number-slot" role="img" aria-label="Espacio para el primer número">?</div>
      <fieldset class="choices operators">
        <legend class="sr-only">Signo de comparación</legend>
        ${[['>', 'Mayor que'], ['<', 'Menor que'], ['=', 'Igual a']].map(([symbol, name]) => `
          <label>
            <input class="sr-only" type="radio" name="operator" aria-label="${name}">
            <span class="control" aria-hidden="true">${symbol === '<' ? '&lt;' : symbol}</span>
          </label>`).join('')}
      </fieldset>
      <div class="number-slot" role="img" aria-label="Espacio para el segundo número">?</div>
    </div>`,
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
          <div class="placeholder portrait" role="img" aria-label="Espacio para la imagen de ${name}"></div>
          <p>${name}</p>
        </div>
      </div>
      ${backLink}
    </section>`;
}
