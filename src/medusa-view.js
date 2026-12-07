import { questionControls } from './question.js';

export const arithmeticExercise = `
  <h2 class="question-prompt" id="question-prompt" tabindex="-1"></h2>
  <p class="exercise-slot medusa-operation"></p>
  ${questionControls}`;

export function renderArithmetic(exercise, { left, right, operator }) {
  const story = operator === '+'
    ? `y le crecen ${right} más. ¿Cuántas tiene ahora?`
    : `y pierde ${right}. ¿Cuántas le quedan?`;
  exercise.querySelector('.question-prompt').textContent = `Medusa tiene ${left} ${left === 1 ? 'serpiente' : 'serpientes'} ${story}`;
  exercise.querySelector('.medusa-operation').textContent = `${left} ${operator} ${right} = ?`;
}
