export const createComputerWorker = () =>
  new Worker('./computerWorker.worker.ts', { type: 'module' });
