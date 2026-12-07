import { questionControls } from './question.js';

export const comparisonExercise = `
  <h2 class="question-prompt comparison" id="question-prompt" tabindex="-1">
    <span class="number-slot"></span>
    <span>?</span>
    <span class="number-slot"></span>
  </h2>
  ${questionControls}`;

export function renderComparison(exercise, { left, right }) {
  const [first, second] = exercise.querySelectorAll('.number-slot');
  first.textContent = left;
  second.textContent = right;
}
