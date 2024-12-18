import { expect, describe, it, beforeEach } from 'vitest';
import type { Result } from '@decipad/language-interfaces';
// eslint-disable-next-line no-restricted-imports
import { buildResult, materializeResult } from '@decipad/language';
import { getDefined, timeout } from '@decipad/utils';
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import AsciiTable from 'ascii-table';
import { N } from '@decipad/number';
import { all, from } from '@decipad/generator-utils';
import { Computer } from '../computer/Computer';
import { getIdentifiedBlocks } from '../testUtils';
import { unnestTableRows } from './unnestTableRows';

describe('unnestTableRows', () => {
  it('unnests materialized table rows', async () => {
    const explanation = [
      {
        indexedBy: 'Table',
        labels: ['label1', 'label2'],
        dimensionLength: 1,
      },
    ];
    const result = buildResult(
      {
        kind: 'materialized-column',
        indexedBy: 'Table',
        atParentIndex: null,
        cellType: {
          kind: 'number',
        },
      },
      [N(1), N(2)]
    );

    expect([...(await all(unnestTableRows(explanation, result)))])
      .toMatchInlineSnapshot(`
          [
            {
              "labelInfo": [
                {
                  "indexAtThisDimension": 0,
                  "indexName": "Table",
                  "indexesOfRemainingLengthsAreZero": true,
                  "label": "label1",
                  "lengthAtThisDimension": 1,
                  "productOfRemainingLengths": 1,
                },
              ],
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
            },
            {
              "labelInfo": [
                {
                  "indexAtThisDimension": 1,
                  "indexName": "Table",
                  "indexesOfRemainingLengthsAreZero": true,
                  "label": "label2",
                  "lengthAtThisDimension": 1,
                  "productOfRemainingLengths": 1,
                },
              ],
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
            },
          ]
      `);
  });

  it('unnests unmaterialized table rows', async () => {
    const explanation = [
      {
        indexedBy: 'Table',
        labels: ['label1', 'label2'],
        dimensionLength: 1,
      },
    ];
    const result = buildResult(
      {
        kind: 'column',
        indexedBy: 'Table',
        atParentIndex: null,
        cellType: {
          kind: 'number',
        },
      },
      () => from([N(1), N(2)])
    );

    expect([...(await all(unnestTableRows(explanation, result)))])
      .toMatchInlineSnapshot(`
      [
        {
          "labelInfo": [
            {
              "indexAtThisDimension": 0,
              "indexName": "Table",
              "indexesOfRemainingLengthsAreZero": true,
              "label": "label1",
              "lengthAtThisDimension": 1,
              "productOfRemainingLengths": 1,
            },
          ],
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
        },
        {
          "labelInfo": [
            {
              "indexAtThisDimension": 1,
              "indexName": "Table",
              "indexesOfRemainingLengthsAreZero": true,
              "label": "label2",
              "lengthAtThisDimension": 1,
              "productOfRemainingLengths": 1,
            },
          ],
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
        },
      ]
    `);
  });

  describe('can provide information for rendering matrices', () => {
    let computer: Computer;
    beforeEach(async () => {
      computer = new Computer({
        initialProgram: getIdentifiedBlocks(
          `Table = { Xs = [10, 20, 30] }`,
          `Matrix = [100, 200] * Table.Xs`
        ),
      });
      await timeout(100);
    });

    it('can retrieve labels', async () => {
      const result = computer.getBlockIdResult$.get('block-1')
        ?.result as Result.Result<'column'>;
      expect(await computer.explainDimensions$.get(result))
        .toMatchInlineSnapshot(`
        [
          {
            "dimensionLength": 2,
            "indexedBy": undefined,
            "labels": [
              "100",
              "200",
            ],
          },
          {
            "dimensionLength": 3,
            "indexedBy": "Table",
            "labels": [
              "10",
              "20",
              "30",
            ],
          },
        ]
      `);
    });

    it('can turn nested matrices to a tabular data format', async () => {
      const result = getDefined(
        computer.getBlockIdResult$.get('block-1')?.result
      ) as Result.Result<'column'>;
      const dimExplanation = getDefined(
        await computer.explainDimensions$.get(result)
      );

      const aTable = new AsciiTable('Matrix');

      aTable.setHeading(
        ...dimExplanation.map((v) => v.indexedBy ?? '(no dimension)')
      );

      for await (const {
        labelInfo,
        result: { value },
      } of unnestTableRows(dimExplanation, result)) {
        aTable.addRow(
          ...labelInfo.map(
            (label) => label.label ?? label.indexAtThisDimension
          ),
          value
        );
      }

      expect(aTable.toString()).toMatchInlineSnapshot(`
        ".-------------------------------.
        |            Matrix             |
        |-------------------------------|
        | (no dimension) | Table |      |
        |----------------|-------|------|
        | 100            | 10    | 1000 |
        | 100            | 20    | 2000 |
        | 100            | 30    | 3000 |
        | 200            | 10    | 2000 |
        | 200            | 20    | 4000 |
        | 200            | 30    | 6000 |
        '-------------------------------'"
      `);
    });
  });

  it('can provide dimension information for rendering product of 2 tables', async () => {
    const computer = new Computer({
      initialProgram: getIdentifiedBlocks(
        `Table1 = {
            Label1 = ["a", "b", "c"]
            Xs = [10, 20, 30]
          }`,
        `Table2 = {
            Label2 = ["d", "e", "f"]
            Ys = [40, 50, 60]
          }`,
        `Matrix = Table1.Xs * Table2.Ys`
      ),
    });
    await timeout(100);

    const explanation = await computer.explainDimensions$.get(
      getDefined(computer.getBlockIdResult$.get('block-2'))
        .result as Result.Result<'materialized-column'>
    );

    expect(explanation).toMatchInlineSnapshot(`
          [
            {
              "dimensionLength": 3,
              "indexedBy": "Table1",
              "labels": [
                "a",
                "b",
                "c",
              ],
            },
            {
              "dimensionLength": 3,
              "indexedBy": "Table2",
              "labels": [
                "d",
                "e",
                "f",
              ],
            },
          ]
      `);
  });

  it.only('can provide dimension information for rendering product of 2 columns inside a table', async () => {
    const computer = new Computer({
      initialProgram: getIdentifiedBlocks(
        `Table1 = {
            Label1 = ["a", "b", "c"]
            Xs = [10, 20, 30]
          }`,
        `Table2 = {
            Label2 = ["d", "e", "f"]
            Ys = [40, 50, 60]
            Matrix = Table1.Xs * Ys
          }`,
        `Table2.Matrix`
      ),
    });
    await timeout(100);

    const result = getDefined(computer.getBlockIdResult$.get('block-2'))
      .result as Result.Result<'materialized-column'>;
    console.log(
      'result',
      JSON.stringify(await materializeResult(result), null, 2)
    );
    const explanation = await computer.explainDimensions$.get(result);

    // TODO: This is wrong, table 2 is swapped with table 1. Fix it
    expect(explanation).toMatchInlineSnapshot(`
      [
        {
          "dimensionLength": 3,
          "indexedBy": "Table2",
          "labels": [
            "a",
            "b",
            "c",
          ],
        },
        {
          "dimensionLength": 3,
          "indexedBy": "Table1",
          "labels": [
            "d",
            "e",
            "f",
          ],
        },
      ]
    `);
  });
});
