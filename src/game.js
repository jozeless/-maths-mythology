import { challenges, difficulties } from './data.js';
import { browserStorage, createMedalInventory } from './medals.js';

export const WIN_TARGET = 5;

export function createGame({ storage = browserStorage(), onProgress = () => {} } = {}) {
  const medals = createMedalInventory(storage);
  let current = null;
  let nextGameId = 0;
  let answeredQuestions = new Set();

  function getProgress() {
    return current && { ...current };
  }

  return {
    getInventory: medals.getInventory,
    getProgress,
    startGame(character, difficulty) {
      if (!challenges.some(({ id }) => id === character)
        || !difficulties.some(({ id }) => id === difficulty)) {
        throw new RangeError('Personaje o dificultad no válidos');
      }

      current = { gameId: ++nextGameId, character, difficulty, correct: 0, won: false };
      answeredQuestions = new Set();
      onProgress(getProgress());
      return getProgress();
    },
    endGame() {
      current = null;
      answeredQuestions.clear();
      onProgress(null);
    },
    recordAnswer({ gameId, questionId, correct }) {
      if (!current || current.gameId !== gameId || current.won
        || typeof questionId !== 'string' || questionId.trim() === ''
        || typeof correct !== 'boolean' || answeredQuestions.has(questionId)) {
        return getProgress();
      }

      answeredQuestions.add(questionId);
      if (correct) {
        current.correct++;
        if (current.correct === WIN_TARGET) {
          current.won = true;
          medals.award(current.character, current.difficulty);
        }
        onProgress(getProgress());
      }

      return getProgress();
    },
  };
}
