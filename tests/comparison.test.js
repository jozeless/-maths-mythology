import { deepEqual, equal, ok } from 'node:assert/strict';
import { test } from 'node:test';
import { createComparisonGenerator } from '../src/comparison.js';

const relations = {
  '>': (left, right) => left > right,
  '<': (left, right) => left < right,
  '=': (left, right) => left === right,
};
const phrases = { '>': 'mayor que', '<': 'menor que', '=': 'igual a' };

for (const [level, min, max] of [['facil', 1, 9], ['medio', 10, 99], ['dificil', 100, 999]]) {
  test(`${level} generates balanced, valid comparisons and one correct option`, () => {
    let seed = 41;
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 2 ** 32;
    };
    const next = createComparisonGenerator(level, random);
    const orders = new Set();
    let previous;
    for (let block = 0; block < 60; block++) {
      const answers = [];
      for (let index = 0; index < 3; index++) {
        const { left, right, answer, options, explanation } = next();
        ok(left >= min && left <= max);
        ok(right >= min && right <= max);
        deepEqual(options, ['>', '<', '=']);
        deepEqual(options.filter((operator) => relations[operator](left, right)), [answer]);
        equal(explanation, `${left} es ${phrases[answer]} ${right}`);
        ok(answer !== previous);
        previous = answer;
        answers.push(answer);
      }
      orders.add(answers.join(''));
      equal(new Set(answers).size, 3);
    }
    ok(orders.size > 1);
  });
}

test('reaches both bounds and keeps unequal operands distinct', () => {
  for (const [random, bound] of [[() => 0, 100], [() => 0.99999, 999]]) {
    const next = createComparisonGenerator('dificil', random);
    for (let index = 0; index < 3; index++) {
      const { left, right, answer } = next();
      ok(left === bound || right === bound);
      equal(left === right, answer === '=');
    }
  }
});
