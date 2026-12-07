export function numberOptions(answer, distractors, random) {
  const available = [...distractors];
  const options = [answer];
  for (let index = 0; index < 2; index++) {
    options.push(available.splice(Math.floor(random() * available.length), 1)[0]);
  }

  return shuffleOptions(options, random);
}

export function shuffleOptions(options, random) {
  for (let index = options.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [options[index], options[other]] = [options[other], options[index]];
  }

  return options;
}
