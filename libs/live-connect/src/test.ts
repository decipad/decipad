import { startWorker } from './startWorker';

export const test = async () => {
  console.log('starting worker...');
  const { rpc } = await startWorker();
  console.log('waiting for worker to be ready...');
  await rpc.isReady;
  console.log('worker ready.');
  console.log('calling worker...');
  const result = await rpc.call('add', { a: 1, b: 2 });
  console.log('RESULT:', result);
};
