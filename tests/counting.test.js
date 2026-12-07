import { equal, ok, deepEqual } from 'node:assert/strict';
import { test } from 'node:test';
import { generateCountingQuestion } from '../src/counting.js';

for (const [level, groupSize, maxGroups] of [['facil', 1, 10], ['medio', 10, 9], ['dificil', 100, 9]]) {
  test(`${level} generates all valid amounts and exactly one correct option`, () => {
    for (let count = 1; count <= maxGroups; count++) {
      const question = generateCountingQuestion(level, () => (count - 0.5) / maxGroups);
      equal(question.groupCount, count);
      equal(question.groupSize, groupSize);
      equal(question.answer, count * groupSize);
      equal(question.options.length, 3);
      equal(new Set(question.options).size, 3);
      equal(question.options.filter((value) => value === question.answer).length, 1);
      ok(question.options.every((value) => value >= groupSize && value <= maxGroups * groupSize
        && value % groupSize === 0));
    }
  });
}

test('shuffles options independently of the selected quantity', () => {
  const values = [0, 0, 0, 0.99, 0.99];
  const unchanged = generateCountingQuestion('facil', () => values.shift());
  const shuffled = generateCountingQuestion('facil', () => 0);
  equal(unchanged.answer, shuffled.answer);
  deepEqual(unchanged.options, [1, 2, 3]);
  deepEqual(shuffled.options, [2, 3, 1]);
});
