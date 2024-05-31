import { describe, it, beforeEach, afterEach } from 'vitest';
import { createRemoteComputerClient } from './RemoteComputerClient';
import { getIdentifiedBlocks } from './testUtils';
import type { RemoteComputerClient } from './types';
import type { Subscription } from 'rxjs';

describe('remote computer client', () => {
  const onError = (err: Error) => {
    throw err;
  };

  let computer: RemoteComputerClient;

  beforeEach(async () => {
    computer = (await createRemoteComputerClient(
      onError
    )) as unknown as RemoteComputerClient;
  });

  afterEach(() => {
    computer.terminate();
  });

  it('can push compute delta and observe results', async ({ expect }) => {
    computer.pushComputeDelta({
      program: {
        upsert: getIdentifiedBlocks('A = 1', 'B = 2', 'C = A + B'),
      },
    });

    let subscription: Subscription | undefined;
    await new Promise<void>((resolve, reject) => {
      subscription = computer.results$.observe().subscribe(async (results) => {
        console.log('TEST results', results);
        try {
          if (!Object.values(results.blockResults).length) {
            return;
          }
          expect(results).toEqual({
            A: 1,
            B: 2,
            C: 3,
          });
          resolve();
        } catch (err) {
          reject(err);
        }
      });
    });
    subscription?.unsubscribe();
  });
});
