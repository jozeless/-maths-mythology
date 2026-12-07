import './style.css';
import { challenges, difficulties } from './data.js';
import { createGame, WIN_TARGET } from './game.js';
import { createArithmeticGenerator } from './arithmetic.js';
import { createComparisonGenerator } from './comparison.js';
import { generateCountingQuestion } from './counting.js';
import { renderArithmetic } from './medusa-view.js';
import { renderComparison } from './minotauro-view.js';
import { renderFlock } from './polifemo-view.js';
import { mountQuestionExercise } from './question.js';
import { resolveRoute } from './router.js';
import { challengeView, medalsView, menuView } from './views.js';

const app = document.querySelector('#app');

function showProgress(progress) {
  const status = app.querySelector('[data-progress]');
  if (!status || !progress) return;

  const { correct, won, character, difficulty } = progress;
  const count = `Aciertos: ${correct}/${WIN_TARGET}`;
  if (won) {
    const { medal, symbol } = challenges.find(({ id }) => id === character);
    const { metal } = difficulties.find(({ id }) => id === difficulty);
    status.textContent = `${count}. ¡Victoria! ${symbol} ${medal} · ${metal}`;
  } else {
    status.textContent = count;
  }

  status.classList.toggle('victory', won);
  app.querySelector('[data-new-game]').hidden = !won;
}

export const game = createGame({ onProgress: showProgress });

function startChallenge(character, difficulty) {
  const { gameId } = game.startGame(character, difficulty);
  const exercise = app.querySelector('.exercise');
  if (character === 'polifemo') {
    mountQuestionExercise(exercise, game, gameId, () => generateCountingQuestion(difficulty), renderFlock);
  } else if (character === 'medusa') {
    mountQuestionExercise(exercise, game, gameId, createArithmeticGenerator(difficulty), renderArithmetic);
  } else {
    mountQuestionExercise(exercise, game, gameId, createComparisonGenerator(difficulty), renderComparison);
  }
}

function render({ moveFocus = false } = {}) {
  const route = resolveRoute(window.location.hash);

  if (route.page === 'challenge') {
    app.innerHTML = challengeView(route.challenge);
    startChallenge(route.challenge.id, app.querySelector('[name="difficulty"]:checked').value);
  } else {
    game.endGame();
    app.innerHTML = route.page === 'medals' ? medalsView(game.getInventory().earned) : menuView();
  }

  if (moveFocus) app.querySelector('h1').focus();
}

app.addEventListener('change', ({ target }) => {
  if (target.name === 'difficulty') {
    startChallenge(game.getProgress().character, target.value);
  }
});

app.addEventListener('click', ({ target }) => {
  if (target.matches('[data-new-game]')) {
    const { character, difficulty } = game.getProgress();
    startChallenge(character, difficulty);
    (app.querySelector('.question-prompt') ?? app.querySelector('[data-progress]')).focus();
  }
});

window.addEventListener('hashchange', () => render({ moveFocus: true }));
render();
