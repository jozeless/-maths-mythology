import { deepEqual, equal, ok } from 'node:assert/strict';
import { test } from 'node:test';
import { createArithmeticGenerator } from '../src/arithmetic.js';

for (const [level, min, max] of [['facil', 1, 9], ['medio', 10, 99], ['dificil', 100, 999]]) {
  test(`${level} keeps operands in range, alternates operators and offers three valid choices`, () => {
    let seed = 41;
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 2 ** 32;
    };
    const next = createArithmeticGenerator(level, random);
    let previous;
    for (let index = 0; index < 120; index++) {
      const { left, right, operator, answer, options } = next();
      ok(left >= min && left <= max);
      ok(right >= min && right <= max);
      equal(operator, previous === undefined || previous === '−' ? '+' : '−');
      equal(answer, operator === '+' ? left + right : left - right);
      ok(answer >= 0);
      equal(options.length, 3);
      equal(new Set(options).size, 3);
      equal(options.filter((value) => value === answer).length, 1);
      ok(options.every((value) => value >= 0 && Math.abs(value - answer) <= 3));
      previous = operator;
    }
  });
}

test('retains the additional digit from addition and allows a zero subtraction', () => {
  const next = createArithmeticGenerator('dificil', () => 0.999);
  const subtraction = next();
  equal(subtraction.answer, 0);
  deepEqual(subtraction.options, [0, 3, 2]);
  const addition = next();
  equal(addition.answer, 1998);
  deepEqual([addition.left, addition.right], [999, 999]);
});

test('puts the larger operand first for subtraction', () => {
  const samples = [0.8, 0, 0.99, 0, 0, 0, 0];
  const next = createArithmeticGenerator('medio', () => samples.shift());
  const { left, right, answer } = next();
  deepEqual([left, right, answer], [99, 10, 89]);
});
