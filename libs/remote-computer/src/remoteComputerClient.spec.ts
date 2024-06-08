import { describe, it, beforeEach, afterEach } from 'vitest';
import { createRemoteComputerClient } from './RemoteComputerClient';
import { getIdentifiedBlocks } from './testUtils';
import type { RemoteComputerClient } from './types/misc';
import { r } from '@decipad/language-utils';

describe('remote computer client', () => {
  const onError = (err: Error) => {
    throw err;
  };

  let computer: RemoteComputerClient;

  beforeEach(async () => {
    computer = (await createRemoteComputerClient(
      onError
    )) as RemoteComputerClient;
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

    const waitForResult$ = async () => {
      await new Promise<void>((resolve, reject) => {
        const subscription = computer.results$
          .observe()
          .subscribe(async (results) => {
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
            }
          `);
              subscription?.unsubscribe();
              resolve();
            } catch (err) {
              reject(err);
            }
          });
      });
    };

    const waitForResult = async () => {
      return new Promise<void>((resolve, reject) => {
        const subscription = computer.results.subscribe((results) => {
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
              }
            `);
            subscription?.unsubscribe();
            resolve();
          } catch (err) {
            reject(err);
          }
        });
      });
    };

    await Promise.all([waitForResult$(), waitForResult()]);

    expect(await computer.getBlockIdResult('block-0')).toMatchInlineSnapshot(`
      {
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
      }
    `);

    expect(await computer.expressionResult(r('A'))).toMatchInlineSnapshot(`
      {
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
      }
    `);

    expect(await computer.getStatement('block-0')).toMatchInlineSnapshot(`undefined`);
  });
});
