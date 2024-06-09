import { describe, it, beforeEach, afterEach } from 'vitest';
// eslint-disable-next-line no-restricted-imports
import { c, r } from '@decipad/language-utils';
import { createRemoteComputerClient } from './RemoteComputerClient';
import { getIdentifiedBlocks } from './testUtils';
import type { RemoteComputerClient } from './types/misc';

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

    expect(await computer.getStatement('block-0')).toMatchInlineSnapshot(
      `
      {
        "args": [
          {
            "args": [
              "exprRef_block_0",
            ],
            "end": {
              "char": 0,
              "column": 1,
              "line": 1,
            },
            "start": {
              "char": 0,
              "column": 1,
              "line": 1,
            },
            "type": "def",
          },
          {
            "args": [
              "number",
              {
                "d": 1n,
                "infinite": false,
                "n": 1n,
                "s": 1n,
              },
              undefined,
            ],
            "end": {
              "char": 4,
              "column": 5,
              "line": 1,
            },
            "inferredType": {
              "anythingness": false,
              "atParentIndex": null,
              "cellType": null,
              "columnNames": null,
              "columnTypes": null,
              "date": null,
              "delegatesIndexTo": undefined,
              "errorCause": null,
              "functionArgNames": undefined,
              "functionBody": undefined,
              "functionName": undefined,
              "functionScopeDepth": undefined,
              "functionness": false,
              "indexName": null,
              "indexedBy": null,
              "node": null,
              "nothingness": false,
              "numberError": null,
              "numberFormat": null,
              "pending": false,
              "rangeOf": null,
              "rowCellNames": null,
              "rowCellTypes": null,
              "rowCount": undefined,
              "rowIndexName": null,
              "symbol": null,
              "tree": undefined,
              "type": "number",
              "unit": null,
            },
            "start": {
              "char": 4,
              "column": 5,
              "line": 1,
            },
            "type": "literal",
          },
        ],
        "end": {
          "char": 4,
          "column": 5,
          "line": 1,
        },
        "inferredType": {
          "anythingness": false,
          "atParentIndex": null,
          "cellType": null,
          "columnNames": null,
          "columnTypes": null,
          "date": null,
          "delegatesIndexTo": undefined,
          "errorCause": null,
          "functionArgNames": undefined,
          "functionBody": undefined,
          "functionName": undefined,
          "functionScopeDepth": undefined,
          "functionness": false,
          "indexName": null,
          "indexedBy": null,
          "node": null,
          "nothingness": false,
          "numberError": null,
          "numberFormat": null,
          "pending": false,
          "rangeOf": null,
          "rowCellNames": null,
          "rowCellTypes": null,
          "rowCount": undefined,
          "rowIndexName": null,
          "symbol": null,
          "tree": undefined,
          "type": "number",
          "unit": null,
        },
        "start": {
          "char": 0,
          "column": 1,
          "line": 1,
        },
        "type": "assign",
      }
    `
    );

    expect(
      await computer.getSymbolDefinedInBlock('block-0')
    ).toMatchInlineSnapshot(`"A"`);

    expect(await computer.variableExists('A')).toBe(true);
    expect(await computer.variableExists('DOES NOT EXIST')).toBe(false);

    expect(await computer.getAvailableIdentifier('A')).toBe('A2');
    expect(await computer.getAvailableIdentifier('A', 10)).toBe('A10');
    expect(await computer.getAvailableIdentifier('Z', 1, true)).toBe('Z');
    expect(await computer.getVarBlockId('A')).toBe('block-0');
    expect(await computer.getVarBlockId('Z')).toBe(undefined);

    expect(
      await computer.expressionType(
        c('+', r('exprRef_block_0'), r('exprRef_block_1'))
      )
    ).toMatchInlineSnapshot(`
      {
        "kind": "number",
        "unit": undefined,
      }
    `);

    expect(await computer.getNamesDefined('block-0')).toMatchInlineSnapshot(`
      [
        {
          "blockId": "block-1",
          "kind": "variable",
          "name": "B",
          "type": {
            "kind": "number",
            "unit": null,
          },
        },
        {
          "blockId": "block-2",
          "kind": "variable",
          "name": "C",
          "type": {
            "kind": "number",
            "unit": null,
          },
        },
      ]
    `);

    expect(await computer.getUnitFromText('32 bananas per squaremile'))
      .toMatchInlineSnapshot(`
      [
        {
          "aliasFor": undefined,
          "exp": DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 1n,
            "s": 1n,
          },
          "known": false,
          "multiplier": DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 1n,
            "s": 1n,
          },
          "unit": "bananas",
        },
        {
          "aliasFor": undefined,
          "baseQuantity": "area",
          "baseSuperQuantity": "area",
          "exp": DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 1n,
            "s": -1n,
          },
          "known": true,
          "multiplier": DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 1n,
            "s": -1n,
          },
          "unit": "squaremiles",
        },
      ]
    `);

    // test listeners
    await new Promise<void>((resolve) => {
      const subscription = computer.getParseableTypeInBlock$
        .observe('block-0')
        .subscribe((result) => {
          if (result == null) {
            return;
          }
          expect(result).toMatchInlineSnapshot(`
            {
              "kind": "number",
              "varName": "exprRef_block_0",
            }
          `);
          resolve();
          subscription.unsubscribe();
        });
    });

    await new Promise<void>((resolve) => {
      const subscription = computer.getBlockIdResult$
        .observe('block-2')
        .subscribe((result) => {
          if (result == null) {
            return;
          }
          expect(result).toMatchInlineSnapshot(`
            {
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
            }
          `);
          resolve();
          subscription.unsubscribe();
        });
    });

    await new Promise<void>((resolve) => {
      const subscription = computer
        .expressionResultFromText$('C')
        .subscribe((result) => {
          if (result.type.kind === 'anything') {
            return;
          }
          expect(result).toMatchInlineSnapshot(`
            {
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
            }
          `);
          resolve();
          subscription.unsubscribe();
        });
    });

    await new Promise<void>((resolve) => {
      const subscription = computer
        .blockResultFromText$('32 kilomenters per mile')
        .subscribe((result) => {
          if (result.type.kind === 'anything') {
            return;
          }
          expect(result).toMatchInlineSnapshot(`
            {
              "type": {
                "kind": "number",
                "unit": [
                  {
                    "exp": DeciNumber {
                      "d": 1n,
                      "infinite": false,
                      "n": 1n,
                      "s": 1n,
                    },
                    "known": false,
                    "multiplier": DeciNumber {
                      "d": 1n,
                      "infinite": false,
                      "n": 1000n,
                      "s": 1n,
                    },
                    "unit": "menters",
                  },
                  {
                    "baseQuantity": "length",
                    "baseSuperQuantity": "length",
                    "exp": DeciNumber {
                      "d": 1n,
                      "infinite": false,
                      "n": 1n,
                      "s": -1n,
                    },
                    "known": true,
                    "multiplier": DeciNumber {
                      "d": 1n,
                      "infinite": false,
                      "n": 1n,
                      "s": 1n,
                    },
                    "unit": "miles",
                  },
                ],
              },
              "value": DeciNumber {
                "d": 1n,
                "infinite": false,
                "n": 32000n,
                "s": 1n,
              },
            }
          `);
          resolve();
          subscription.unsubscribe();
        });
    });

    await new Promise<void>((resolve) => {
      const subscription = computer.getVarResult$
        .observe('exprRef_block_2')
        .subscribe((result) => {
          if (result == null) {
            return;
          }
          expect(result).toMatchInlineSnapshot(`
            {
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
            }
          `);
          resolve();
          subscription.unsubscribe();
        });
    });
  });
});
