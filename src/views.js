import { challenges } from './data.js';

const backLink = '<a class="back control" href="#/">Volver al menú</a>';
const difficulties = ['Fácil', 'Medio', 'Difícil'];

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

export function medalsView() {
  return `
    <section class="medals">
      <h1 tabindex="-1">Mis medallas</h1>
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
        ${difficulties.map((difficulty, index) => `
          <label>
            <input class="sr-only" type="radio" name="difficulty" ${index === 0 ? 'checked' : ''}>
            <span class="control">${difficulty}</span>
          </label>`).join('')}
      </fieldset>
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
