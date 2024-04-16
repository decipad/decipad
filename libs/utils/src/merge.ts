export function merge<T>(leaderArr: Array<T>, fillerArr: Array<T>) {
  const shallowLeaderArr = [...leaderArr];

  for (let i = 0; i < shallowLeaderArr.length && i < fillerArr.length; i++) {
    if (leaderArr[i] != null) {
      continue;
    }

    shallowLeaderArr[i] = fillerArr[i];
  }

  return shallowLeaderArr;
}
