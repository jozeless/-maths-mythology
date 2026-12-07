import { shuffleOptions } from './options.js';

const minimums = { facil: 1, medio: 10, dificil: 100 };
const optionLabels = { '>': 'Mayor que', '<': 'Menor que', '=': 'Igual a' };
const options = Object.keys(optionLabels);

export function createComparisonGenerator(difficulty, random = Math.random) {
  const min = minimums[difficulty];
  const size = min * 9;
  let remaining = [];
  let previous;

  return () => {
    if (remaining.length === 0) {
      // Each block of three includes every relation, with no repeat at the boundary.
      remaining = shuffleOptions([...options], random);
      if (remaining[0] === previous) [remaining[0], remaining[1]] = [remaining[1], remaining[0]];
    }

    const answer = remaining.shift();
    previous = answer;
    const first = min + Math.floor(random() * size);
    let left = first;
    let right = first;

    if (answer !== '=') {
      // Sample the other operand from the range with the first value removed.
      const candidate = min + Math.floor(random() * (size - 1));
      const second = candidate >= first ? candidate + 1 : candidate;
      [left, right] = answer === '>'
        ? [Math.max(first, second), Math.min(first, second)]
        : [Math.min(first, second), Math.max(first, second)];
    }

    return {
      left,
      right,
      answer,
      options,
      optionLabels,
      explanation: `${left} es ${optionLabels[answer].toLowerCase()} ${right}`,
    };
  };
}
