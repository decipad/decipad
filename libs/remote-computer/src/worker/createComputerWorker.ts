// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
import Worker from './computerWorker.worker?worker';

export const createComputerWorker = () => new Worker();
