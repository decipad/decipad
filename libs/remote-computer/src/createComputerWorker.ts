import Worker from './computerWorker.worker.ts?worker';

export const createComputerWorker = () => new Worker();
