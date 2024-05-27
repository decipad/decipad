import { describe, it, beforeEach, afterEach } from 'vitest';
import { createRemoteComputerClient } from './RemoteComputerClient';
import { getIdentifiedBlocks } from './testUtils';
import type { RemoteComputerClient } from './types';

describe('remote computer client', () => {
  const onError = (err: Error) => {
    throw err;
  };

  let computer: RemoteComputerClient;

  beforeEach(async () => {
    computer = await createRemoteComputerClient(onError);
  });

  afterEach(() => {
    computer.terminate();
  });

  it('can push compute delta and observe results', async ({ expect }) => {
    await computer.pushComputeDelta({
      program: {
        upsert: getIdentifiedBlocks('A = 1', 'B = 2', 'C = A + B'),
      },
    });

    computer.results$.observe().subscribe((results) => {
      expect(results).toEqual({
        A: 1,
        B: 2,
        C: 3,
      });
    });
  });
});
