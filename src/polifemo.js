import { generateCountingQuestion } from './counting.js';
import { renderFlock } from './polifemo-view.js';

export function mountCountingExercise(exercise, game, { gameId, difficulty }) {
  const flock = exercise.querySelector('.flock');
  const prompt = exercise.querySelector('.count-prompt');
  const options = exercise.querySelector('.count-options');
  const feedback = exercise.querySelector('.count-feedback');
  const next = exercise.querySelector('.count-next');
  let questionNumber = 0;
  let question;
  let answered;

  function showQuestion() {
    question = generateCountingQuestion(difficulty);
    questionNumber++;
    answered = false;
    renderFlock(flock, question);
    options.innerHTML = question.options.map((value) =>
      `<button type="button" class="control" value="${value}">${value}</button>`).join('');
    feedback.textContent = '';
    next.hidden = true;
  }

  options.onclick = ({ target }) => {
    const progress = game.getProgress();
    if (!target.matches('button') || answered || progress?.gameId !== gameId || progress.won) return;

    answered = true;
    const correct = Number(target.value) === question.answer;
    for (const button of options.children) button.disabled = true;

    const { won } = game.recordAnswer({ gameId, questionId: String(questionNumber), correct });
    feedback.textContent = correct ? '¡Muy bien!' : `¡Buen intento! La respuesta correcta es ${question.answer}.`;
    next.hidden = won;

    if (won) {
      exercise.closest('.challenge').querySelector('[data-new-game]').focus();
    } else {
      next.focus();
    }
  };

  next.onclick = () => {
    const progress = game.getProgress();
    if (!answered || progress?.gameId !== gameId || progress.won) return;

    showQuestion();
    prompt.focus();
  };

  showQuestion();
}
