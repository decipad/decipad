import { all } from './all';
import { queuedGen } from './queuedGen';

describe('queuedGen', () => {
  it('queues', async () => {
    const queue = queuedGen<number>();

    (async () => {
      await queue.push(1);
      await queue.push(2);
      await queue.push(3);
      queue.end();
    })();

    expect(await all(queue.gen())).toEqual([1, 2, 3]);
  });
});
