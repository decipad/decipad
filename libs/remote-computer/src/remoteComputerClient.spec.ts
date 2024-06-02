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
        try {
          if (!Object.values(results.blockResults).length) {
            return;
          }
          expect(results).toMatchInlineSnapshot(`
            {
              "blockResults": {
                "block-0": {
                  "epoch": 1n,
                  "id": "block-0",
                  "result": {
                    "type": {
                      "kind": "number",
                      "unit": null,
                    },
                    "value": DeciNumber {
                      "d": 1n,
                      "infinite": false,
                      "n": 1n,
                      "s": 1n,
                    },
                  },
                  "type": "computer-result",
                  "usedNames": [],
                  "visibleVariables": {
                    "global": Set {
                      "exprRef_block_0",
                      "A",
                      "exprRef_block_1",
                      "B",
                      "exprRef_block_2",
                      "C",
                    },
                    "local": Set {},
                  },
                },
                "block-1": {
                  "epoch": 1n,
                  "id": "block-1",
                  "result": {
                    "type": {
                      "kind": "number",
                      "unit": null,
                    },
                    "value": DeciNumber {
                      "d": 1n,
                      "infinite": false,
                      "n": 2n,
                      "s": 1n,
                    },
                  },
                  "type": "computer-result",
                  "usedNames": [],
                  "visibleVariables": {
                    "global": Set {
                      "exprRef_block_0",
                      "A",
                      "exprRef_block_1",
                      "B",
                      "exprRef_block_2",
                      "C",
                    },
                    "local": Set {},
                  },
                },
                "block-2": {
                  "epoch": 1n,
                  "id": "block-2",
                  "result": {
                    "type": {
                      "kind": "number",
                      "unit": null,
                    },
                    "value": DeciNumber {
                      "d": 1n,
                      "infinite": false,
                      "n": 3n,
                      "s": 1n,
                    },
                  },
                  "type": "computer-result",
                  "usedNames": [
                    [
                      "",
                      "A",
                    ],
                    [
                      "",
                      "B",
                    ],
                  ],
                  "visibleVariables": {
                    "global": Set {
                      "exprRef_block_0",
                      "A",
                      "exprRef_block_1",
                      "B",
                      "exprRef_block_2",
                      "C",
                    },
                    "local": Set {},
                  },
                },
              },
              "indexLabels": Map {},
              "result": undefined,
            }
          `);
          resolve();
        } catch (err) {
          reject(err);
        }
      });
    });
    subscription?.unsubscribe();
  });
});
