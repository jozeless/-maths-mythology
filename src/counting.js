import { numberOptions } from './number-options.js';

const levels = {
  facil: { groupSize: 1, maxGroups: 10 },
  medio: { groupSize: 10, maxGroups: 9 },
  dificil: { groupSize: 100, maxGroups: 9 },
};

export function generateCountingQuestion(difficulty, random = Math.random) {
  const { groupSize, maxGroups } = levels[difficulty];
  const randomIndex = (length) => Math.floor(random() * length);
  const groupCount = 1 + randomIndex(maxGroups);
  const answer = groupCount * groupSize;
  const distractors = Array.from({ length: maxGroups }, (_, index) => (index + 1) * groupSize)
    .filter((value) => value !== answer);
  return { groupCount, groupSize, answer, options: numberOptions(answer, distractors, random) };
}
