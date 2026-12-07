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
  const options = [answer];
  for (let index = 0; index < 2; index++) {
    options.push(distractors.splice(randomIndex(distractors.length), 1)[0]);
  }

  for (let index = options.length - 1; index > 0; index--) {
    const other = randomIndex(index + 1);
    [options[index], options[other]] = [options[other], options[index]];
  }

  return { groupCount, groupSize, answer, options };
}
