import { numberOptions } from './number-options.js';

const ranges = {
  facil: [1, 9],
  medio: [10, 99],
  dificil: [100, 999],
};

export function createArithmeticGenerator(difficulty, random = Math.random) {
  const [min, max] = ranges[difficulty];
  const operand = () => min + Math.floor(random() * (max - min + 1));
  let addition = random() < 0.5;

  return () => {
    let left = operand();
    let right = operand();
    if (!addition && right > left) [left, right] = [right, left];

    const operator = addition ? '+' : '−';
    const answer = addition ? left + right : left - right;
    addition = !addition;

    const distractors = [-3, -2, -1, 1, 2, 3].map((offset) => answer + offset)
      .filter((value) => value >= 0);
    return { left, right, operator, answer, options: numberOptions(answer, distractors, random) };
  };
}
