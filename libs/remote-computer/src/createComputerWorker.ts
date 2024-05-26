export const createComputerWorker = () =>
  new Worker('./computerWorker.ts', { type: 'module' });
