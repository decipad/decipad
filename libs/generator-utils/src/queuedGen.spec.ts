import { all } from './all';
import { queuedGen } from './queuedGen';

describe('queuedGen', () => {
  it('queues', async () => {
    const queue = queuedGen<number>();
    queue.push(1);
    queue.push(2);
    queue.push(3);
    queue.end();

    expect(await all(queue.gen())).toEqual([1, 2, 3]);
  });
});
