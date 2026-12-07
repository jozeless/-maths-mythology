import { deepEqual, equal, throws } from 'node:assert/strict';
import { test } from 'node:test';
import { createGame } from '../src/game.js';
import { MEDAL_STORAGE_KEY, medalTotals } from '../src/medals.js';

function memoryStorage() {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
}

function answer(game, gameId, questionId, correct = true) {
  return game.recordAnswer({ gameId, questionId: String(questionId), correct });
}

function win(game, character, difficulty) {
  const { gameId } = game.startGame(character, difficulty);
  for (let question = 1; question <= 5; question++) answer(game, gameId, question);
}

test('four correct answers earn nothing; the fifth awards exactly once', () => {
  const game = createGame({ storage: memoryStorage() });
  const { gameId } = game.startGame('polifemo', 'facil');
  for (let question = 1; question <= 4; question++) answer(game, gameId, question);
  equal(game.getProgress().correct, 4);
  equal(game.getProgress().won, false);
  equal(game.getInventory().earned.polifemo.facil, 0);

  answer(game, gameId, 5);
  answer(game, gameId, 5);
  answer(game, gameId, 6);
  equal(game.getProgress().correct, 5);
  equal(game.getProgress().won, true);
  equal(game.getInventory().earned.polifemo.facil, 1);
  equal(game.getInventory().balance.polifemo.facil, 1);
});

test('wrong answers leave progress and each question is counted at most once', () => {
  const game = createGame({ storage: memoryStorage() });
  const { gameId } = game.startGame('medusa', 'medio');
  answer(game, gameId, 1);
  answer(game, gameId, 1);
  answer(game, gameId, 2, false);
  answer(game, gameId, 2);
  equal(game.getProgress().correct, 1);
  for (let question = 3; question <= 6; question++) answer(game, gameId, question);
  equal(game.getProgress().won, true);
  equal(game.getInventory().earned.medusa.medio, 1);
});

test('changing level resets progress and ignores answers from the previous game', () => {
  const game = createGame({ storage: memoryStorage() });
  const first = game.startGame('minotauro', 'facil');
  answer(game, first.gameId, 1);
  const second = game.startGame('minotauro', 'dificil');
  answer(game, first.gameId, 2);
  equal(game.getProgress().correct, 0);
  answer(game, second.gameId, 1);
  equal(game.getProgress().correct, 1);
  game.endGame();
  equal(answer(game, second.gameId, 2), null);
  throws(() => game.startGame('minotauro', 'experto'), RangeError);
});

test('repeated medals and each metal persist independently of active progress', () => {
  const storage = memoryStorage();
  const game = createGame({ storage });
  win(game, 'polifemo', 'facil');
  win(game, 'polifemo', 'facil');
  win(game, 'medusa', 'medio');
  win(game, 'minotauro', 'dificil');
  const reloaded = createGame({ storage });
  equal(reloaded.getProgress(), null);
  const { earned, balance } = reloaded.getInventory();
  deepEqual(earned, {
    polifemo: { facil: 2, medio: 0, dificil: 0 },
    medusa: { facil: 0, medio: 1, dificil: 0 },
    minotauro: { facil: 0, medio: 0, dificil: 1 },
  });
  deepEqual(medalTotals(earned), { facil: 2, medio: 1, dificil: 1 });
  deepEqual(balance, earned);

  balance.polifemo.facil = 0;
  storage.setItem(MEDAL_STORAGE_KEY, JSON.stringify({ earned, balance }));
  win(reloaded, 'polifemo', 'facil');
  equal(reloaded.getInventory().earned.polifemo.facil, 3);
  equal(reloaded.getInventory().balance.polifemo.facil, 1);
});

test('malformed JSON, missing fields and invalid counts reset to zero', () => {
  const storage = memoryStorage();
  const game = createGame({ storage });
  const empty = game.getInventory();
  const invalid = structuredClone(empty);
  invalid.balance.minotauro.dificil = 1;
  for (const raw of ['{', '{}', JSON.stringify(invalid)]) {
    storage.setItem(MEDAL_STORAGE_KEY, raw);
    deepEqual(createGame({ storage }).getInventory(), empty);
  }
  storage.setItem(MEDAL_STORAGE_KEY, '{');
  win(game, 'medusa', 'medio');
  equal(createGame({ storage }).getInventory().earned.medusa.medio, 1);
});

test('blocked storage keeps repeat rewards in memory', () => {
  const unavailable = () => { throw new Error('Storage blocked'); };
  for (const storage of [
    { getItem: unavailable, setItem: unavailable },
    { getItem: () => null, setItem: unavailable },
  ]) {
    const game = createGame({ storage });
    win(game, 'polifemo', 'medio');
    win(game, 'polifemo', 'medio');
    equal(game.getInventory().earned.polifemo.medio, 2);
    equal(game.getInventory().balance.polifemo.medio, 2);
  }
});
