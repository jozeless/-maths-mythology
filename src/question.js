export const questionControls = `
  <div class="question-options" role="group" aria-labelledby="question-prompt"></div>
  <p class="question-feedback" role="status" aria-atomic="true"></p>
  <button type="button" class="control question-next" hidden>Siguiente</button>`;

export function mountQuestionExercise(exercise, game, gameId, generateQuestion, renderQuestion) {
  const prompt = exercise.querySelector('.question-prompt');
  const options = exercise.querySelector('.question-options');
  const feedback = exercise.querySelector('.question-feedback');
  const next = exercise.querySelector('.question-next');
  let questionNumber = 0;
  let question;
  let answered;

  function showQuestion() {
    question = generateQuestion();
    questionNumber++;
    answered = false;
    renderQuestion(exercise, question);
    options.replaceChildren(...question.options.map((value) => {
      const button = options.ownerDocument.createElement('button');
      button.type = 'button';
      button.className = 'control';
      button.value = value;
      button.textContent = value;
      const label = question.optionLabels?.[value];
      if (label) button.setAttribute('aria-label', label);
      return button;
    }));
    feedback.textContent = '';
    next.hidden = true;
  }

  options.onclick = ({ target }) => {
    const progress = game.getProgress();
    if (!target.matches('button') || answered || progress?.gameId !== gameId || progress.won) return;

    answered = true;
    const correct = target.value === String(question.answer);
    for (const button of options.children) button.disabled = true;

    const { won } = game.recordAnswer({ gameId, questionId: String(questionNumber), correct });
    const message = correct ? '¡Muy bien!' : '¡Buen intento!';
    const explanation = question.explanation ?? (correct ? '' : `La respuesta correcta es ${question.answer}.`);
    feedback.textContent = explanation ? `${message} ${explanation}` : message;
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
