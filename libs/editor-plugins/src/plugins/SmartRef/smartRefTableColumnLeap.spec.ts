/**
 * To implement "full smart refs" we need a leap
 *
 * This leap entails these features:
 *
 *  - Variable names become labels
 *  - Every variable is a smart ref
 *  - Every reference to a column is a smart ref
 *
 * However, to make the leap we need to support existing notebooks.
 *
 * This test will document corner cases, and how existing notebooks react.
 *
 * To make the leap, these tests should pass, be it through a migration or another method
 *
 * If they don't pass, then surely existing models will break
 */

import { Computer } from '@decipad/computer';
import { editorToProgram } from '@decipad/editor-language-elements';
import {
  createTPlateEditor,
  ELEMENT_TABLE,
  ELEMENT_TABLE_CAPTION,
  ELEMENT_TABLE_COLUMN_FORMULA,
  ELEMENT_TABLE_VARIABLE_NAME,
  ELEMENT_TD,
  ELEMENT_TH,
  ELEMENT_TR,
  MyValue,
  TableCellElement,
  TableCellType,
  TableColumnFormulaElement,
  TableElement,
  TableHeaderElement,
} from '@decipad/editor-types';
import { timeout } from '@decipad/utils';
import { BaseEditor, Editor } from 'slate';
import { createCodeLine } from '@decipad/editor-utils';
import { createSmartRefPlugin } from './createSmartRefPlugin';
import { typeSnapshotSerializer } from '../../../../language/src/testUtils';

expect.addSnapshotSerializer(typeSnapshotSerializer);

it('supports a variable name with the same name as a table', async () => {
  expect(
    await run(
      createCodeLine({ id: 'codeline_id', varName: 'Column1', code: '10' }),
      mkTable({ col2Name: 'Column2', col2Formula: 'exprRef_codeline_id + 1' })
    )
  ).toMatchInlineSnapshot(`
    Array [
      Object {
        "type": number,
        "value": DeciNumber(10),
      },
      Object {
        "type": table<Column1 = number, Column2 = number>,
        "value": Array [
          Array [
            DeciNumber(1),
          ],
          Array [
            DeciNumber(11),
          ],
        ],
      },
      Object {
        "type": column<number, indexed by TableName>,
        "value": Array [
          DeciNumber(1),
        ],
      },
      Object {
        "type": column<number, indexed by TableName>,
        "value": Array [
          DeciNumber(11),
        ],
      },
    ]
  `);
});

it('supports a table column named the same as the table (1 - does not refer to it)', async () => {
  expect(
    await run(mkTable({ col2Name: 'TableName', col2Formula: 'Column1 + 1' }))
  ).toMatchInlineSnapshot(`
    Array [
      Object {
        "type": table<Column1 = number, TableName = number>,
        "value": Array [
          Array [
            DeciNumber(1),
          ],
          Array [
            DeciNumber(2),
          ],
        ],
      },
      Object {
        "type": column<number, indexed by TableName_1>,
        "value": Array [
          DeciNumber(1),
        ],
      },
      Object {
        "type": column<number, indexed by TableName_1>,
        "value": Array [
          DeciNumber(2),
        ],
      },
    ]
  `);
});

it('supports a table column named the same as the table (2 - tricky name used in its own definition)', async () => {
  expect(
    await run(
      mkTable({ col2Name: 'TableName', col2Formula: 'TableName.Column1 + 1' })
    )
  ).toMatchInlineSnapshot(`
    Array [
      Object {
        "type": table<Column1 = number, TableName = number>,
        "value": Array [
          Array [
            DeciNumber(1),
          ],
          Array [
            DeciNumber(2),
          ],
        ],
      },
      Object {
        "type": column<number, indexed by TableName_1>,
        "value": Array [
          DeciNumber(1),
        ],
      },
      Object {
        "type": column<number, indexed by TableName_1>,
        "value": Array [
          DeciNumber(2),
        ],
      },
    ]
  `);
});

it('supports a table column named the same as the table (3 - defined before)', async () => {
  expect(
    await run(
      mkTable({
        col2Name: 'TableName',
        col2Formula: '2',
        col3Name: 'UsesTableName',
        col3Formula: 'TableName + 1',
      })
    )
  ).toMatchInlineSnapshot(`
    Array [
      Object {
        "type": table<Column1 = number, TableName = number, UsesTableName = number>,
        "value": Array [
          Array [
            DeciNumber(1),
          ],
          Array [
            DeciNumber(2),
          ],
          Array [
            DeciNumber(3),
          ],
        ],
      },
      Object {
        "type": column<number, indexed by TableName_1>,
        "value": Array [
          DeciNumber(1),
        ],
      },
      Object {
        "type": column<number, indexed by TableName_1>,
        "value": Array [
          DeciNumber(2),
        ],
      },
      Object {
        "type": column<number, indexed by TableName_1>,
        "value": Array [
          DeciNumber(3),
        ],
      },
    ]
  `);
});

it('supports a table column named the same as the table (4 - defined after)', async () => {
  expect(
    await run(
      mkTable({
        col2Name: 'Column2',
        col2Formula: 'TableName.Column1 + 1',
        col3Name: 'TableName',
        col3Formula: '99999',
      })
    )
  ).toMatchInlineSnapshot(`
    Array [
      Object {
        "type": table<Column1 = number, Column2 = number, TableName = number>,
        "value": Array [
          Array [
            DeciNumber(1),
          ],
          Array [
            DeciNumber(2),
          ],
          Array [
            DeciNumber(99999),
          ],
        ],
      },
      Object {
        "type": column<number, indexed by TableName_1>,
        "value": Array [
          DeciNumber(1),
        ],
      },
      Object {
        "type": column<number, indexed by TableName_1>,
        "value": Array [
          DeciNumber(2),
        ],
      },
      Object {
        "type": column<number, indexed by TableName_1>,
        "value": Array [
          DeciNumber(99999),
        ],
      },
    ]
  `);
});

it('supports a table column named the same as the table (5 - defined after)', async () => {
  expect(
    await run(
      mkTable({
        col2Name: 'TableName',
        col2Formula: 'lookup(TableName, TableName.Column1 == 1).Column1 + 41',
      })
    )
  ).toMatchInlineSnapshot(`
    Array [
      Object {
        "type": table<Column1 = number, TableName = number>,
        "value": Array [
          Array [
            DeciNumber(1),
          ],
          Array [
            DeciNumber(42),
          ],
        ],
      },
      Object {
        "type": column<number, indexed by TableName_1>,
        "value": Array [
          DeciNumber(1),
        ],
      },
      Object {
        "type": column<number, indexed by TableName_1>,
        "value": Array [
          DeciNumber(42),
        ],
      },
    ]
  `);
});

it('Legacy reference to a table column ID (now we use blockId + columnId for this)', async () => {
  const idOfColumn = `id_TableName_headers_${'Column2'}`;
  expect(
    await run(
      mkTable({ col2Name: 'Column2', col2Formula: '2' }),
      createCodeLine({ id: 'code', code: `exprRef_${idOfColumn} + 100` })
    )
  ).toMatchInlineSnapshot(`
    Array [
      Object {
        "type": table<Column1 = number, Column2 = number>,
        "value": Array [
          Array [
            DeciNumber(1),
          ],
          Array [
            DeciNumber(2),
          ],
        ],
      },
      Object {
        "type": column<number, indexed by TableName>,
        "value": Array [
          DeciNumber(1),
        ],
      },
      Object {
        "type": column<number, indexed by TableName>,
        "value": Array [
          DeciNumber(2),
        ],
      },
      Object {
        "type": column<number, indexed by TableName>,
        "value": Array [
          DeciNumber(102),
        ],
      },
    ]
  `);
});

const run = async (...elements: MyValue[number][]) => {
  const editor = createTPlateEditor({
    plugins: [createSmartRefPlugin()],
  });
  editor.children = elements as MyValue;

  Editor.normalize(editor as BaseEditor, { force: true });

  const computer = new Computer({ requestDebounceMs: 0 });
  const program = await editorToProgram(editor, computer);

  computer.pushCompute(program);
  await timeout(0);

  const ret = computer.results$.get();

  return Object.values(ret.blockResults).map((r) => r.result ?? r.error);
};

/** Create a table TableName with a Column1, easily customize Column2 (and optionally add Column3) */
const mkTable = ({
  col2Name,
  col2Formula,
  col3Name,
  col3Formula,
}: {
  col2Name: string;
  col2Formula: string;
  col3Name?: string;
  col3Formula?: string;
}): TableElement => ({
  type: ELEMENT_TABLE,
  id: `id_TableName`,
  children: [
    {
      type: ELEMENT_TABLE_CAPTION,
      id: `id_TableName_caption`,
      children: [
        {
          type: ELEMENT_TABLE_VARIABLE_NAME,
          id: `id_TableName_variable_name`,
          children: [{ text: 'TableName' }],
        },
        {
          type: ELEMENT_TABLE_COLUMN_FORMULA,
          id: `id_${col2Name}_formula`,
          columnId: `id_TableName_headers_${col2Name}`,
          children: [{ text: col2Formula }],
        },
        ...(col3Name && col3Formula
          ? [
              {
                type: ELEMENT_TABLE_COLUMN_FORMULA,
                id: `id_${col3Name}_formula`,
                columnId: `id_TableName_headers_${col3Name}`,
                children: [{ text: col3Formula }],
              } as TableColumnFormulaElement,
            ]
          : []),
      ],
    },
    {
      type: ELEMENT_TR,
      id: `id_TableName_headers`,
      children: [
        {
          type: ELEMENT_TH,
          id: `id_TableName_headers_one`,
          children: [{ text: 'Column1' }],
          cellType: { kind: 'number' } as TableCellType,
        },
        {
          type: ELEMENT_TH,
          id: `id_TableName_headers_${col2Name}`,
          children: [{ text: col2Name }],
          cellType: { kind: 'table-formula' } as TableCellType,
        },

        ...(col3Name && col3Formula
          ? [
              {
                type: ELEMENT_TH,
                id: `id_TableName_headers_${col3Name}`,
                children: [{ text: col3Name }],
                cellType: { kind: 'table-formula' } as TableCellType,
              },
            ]
          : []),
      ] as TableHeaderElement[],
    },
    {
      type: ELEMENT_TR,
      id: `id_TableName_row_1`,
      children: [
        {
          type: ELEMENT_TD,
          id: `id_TableName_row_1_one`,
          children: [{ text: '1' }],
        },
        {
          type: ELEMENT_TD,
          id: `id_TableName_row_1_${col2Name}`,
          children: [{ text: '' }],
        },
        ...(col3Name && col3Formula
          ? [
              {
                type: ELEMENT_TD,
                id: `id_TableName_row_1_${col3Name}`,
                children: [{ text: '' }],
              } as TableCellElement,
            ]
          : []),
      ],
    },
  ],
});
