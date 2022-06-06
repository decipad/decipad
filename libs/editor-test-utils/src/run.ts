interface Global {
  beforeTests?: () => void;
}

export const run = (suite: () => void) => {
  const g = global as Global;
  const { beforeTests } = g;
  if (beforeTests) {
    beforeTests();
  }
  suite();
};
