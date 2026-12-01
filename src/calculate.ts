export default function distributeAmount(amounts: number[], injection: number) {
  const withRankings = amounts
    .map((originalValue, originalIndex) => ({
      originalValue: Math.round(originalValue * 100),
      originalIndex,
      newValue: Math.round(originalValue * 100),
    }))
    .sort((a, b) => a.originalValue - b.originalValue);

  let remainingInjection = Math.round(injection * 100);
  let i = 1;

  while (remainingInjection > 0 && i < withRankings.length) {
    const diff = withRankings[i].newValue - withRankings[i - 1].newValue;

    if (diff > 0) {
      const amountToSplitBy = i;
      const amountRequiredToEqualise = diff * amountToSplitBy;
      if (amountRequiredToEqualise <= remainingInjection) {
        for (let j = 0; j < i; j++) {
          withRankings[j].newValue += diff;
        }
        remainingInjection -= amountRequiredToEqualise;
      } else {
        const shareForEach = Math.floor(remainingInjection / amountToSplitBy);
        const remainder = remainingInjection % amountToSplitBy;
        for (let j = 0; j < i; j++) {
          withRankings[j].newValue += shareForEach;
          if (j < remainder) {
            withRankings[j].newValue += 1;
          }
        }
        remainingInjection = 0;
      }
    }
    i++;
  }

  if (remainingInjection > 0) {
    const shareForEach = Math.floor(remainingInjection / 100 / amounts.length) * 100;
    const remainder = (remainingInjection / 100) % amounts.length;

    for (let j = 0; j < amounts.length; j++) {
      withRankings[j].newValue += shareForEach;
      if (j < remainder) {
        withRankings[j].newValue += 100;
      }
    }
  }

  return withRankings
    .sort((a, b) => a.originalIndex - b.originalIndex)
    .map(({ originalValue, newValue }) => ({
      originalValue: originalValue / 100,
      newValue: newValue / 100,
      add: (newValue - originalValue) / 100,
    }));
}
