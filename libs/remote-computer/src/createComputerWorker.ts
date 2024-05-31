// eslint-disable-next-line import/extensions
// import Worker from './computerWorker.worker.ts?worker';

export const createComputerWorker = () =>
  new Worker('./computerWorker.worker', { type: 'module' });
