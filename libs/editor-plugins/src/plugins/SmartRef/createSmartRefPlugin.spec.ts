import type { Computer } from '@decipad/computer-interfaces';
import type {
  CodeLineElement,
  MyEditor,
  MyValue,
  TableElement,
} from '@decipad/editor-types';
import {
  createMyPlateEditor,
  ELEMENT_CODE_LINE,
  ELEMENT_SMART_REF,
  ELEMENT_TABLE,
  ELEMENT_TABLE_CAPTION,
  ELEMENT_TABLE_VARIABLE_NAME,
  ELEMENT_TH,
  ELEMENT_TR,
} from '@decipad/editor-types';
import { convertCodeSmartRefs, createCodeLine } from '@decipad/editor-utils';
import { editorToProgram } from '@decipad/editor-language-elements';
import type { BaseEditor } from 'slate';
import { Editor } from 'slate';
import { createSmartRefPlugin } from './createSmartRefPlugin';
import { vi, expect, beforeEach, it } from 'vitest';
import { getComputer } from '@decipad/computer';
import { inspect } from "node:util";

type VarAndCol = [string, string?];

vi.mock('nanoid', () => ({
  nanoid: () => 'nanoid()',
}));

let editor: MyEditor;
let computer: Computer;
beforeEach(() => {
  editor = createMyPlateEditor({
    plugins: [createSmartRefPlugin()],
  });
  editor.children = [
    {
      type: ELEMENT_TABLE,
      id: 'Table1Id',
      children: [
        {
          type: ELEMENT_TABLE_CAPTION,
          id: '1',
          children: [
            {
              type: ELEMENT_TABLE_VARIABLE_NAME,
              id: '1',
              children: [{ text: 'Table1' }],
            },
          ],
        },
        {
          type: ELEMENT_TR,
          id: '1',
          children: [
            {
              type: ELEMENT_TH,
              id: 'Column1Id',
              children: [{ text: 'Column1' }],
              cellType: { kind: 'anything' },
            },
          ],
        },
      ],
    } as TableElement,
    createCodeLine({ id: 'varId', code: 'var = 1' }),
  ] as unknown as MyValue;

  computer = getComputer();
});

it('can turn text into smartrefs', async () => {
  editor.children = [
    ...editor.children,
    createCodeLine({ id: '2', code: 'var' }),
  ];
  await computer.pushComputeDelta({
    program: {
      upsert: await editorToProgram(editor, editor.children, computer),
    },
  });

  const names = (await computer.getNamesDefined()).flatMap(
    (n): [VarAndCol, VarAndCol][] => {
      if (n.autocompleteGroup === 'variable' && n.blockId) {
        return [[[n.name], [n.blockId]]];
      }
      if (n.kind === 'column' && n.blockId && n.columnId) {
        return [
          [n.name.split('.') as [string, string], [n.blockId, n.columnId]],
        ];
      }
      return [];
    }
  );
  convertCodeSmartRefs(editor, [2], names);

  expect(editor.children[2].children[1]).toMatchInlineSnapshot(`
    {
      "blockId": "varId",
      "children": [
        {
          "text": "",
        },
      ],
      "columnId": null,
      "id": "nanoid()",
      "type": "smart-ref",
    }
  `);
});

it('can turn text into smartrefs (columns edition)', async () => {
  editor.children = [
    ...editor.children,
    createCodeLine({ id: '2', code: 'Table1.Column1' }),
  ];

  console.log({ children: editor.children })

  await computer.pushComputeDelta({
    program: {
      upsert: await editorToProgram(editor, editor.children, computer),
    },
  });

  const names = (await computer.getNamesDefined()).flatMap(
    (n): [VarAndCol, VarAndCol][] => {
      if (n.autocompleteGroup === 'variable' && n.blockId) {
        return [[[n.name], [n.blockId]]];
      }
      if (n.autocompleteGroup === 'column' && n.blockId && n.columnId) {
        return [
          [n.name.split('.') as [string, string], [n.blockId, n.columnId]],
        ];
      }
      return [];
    }
  );

  console.log({ names: inspect(names) });
  debugger;
  convertCodeSmartRefs(editor, [2], names);

  console.log(inspect(editor.children, false, 100));

  expect(editor.children[2].children[1]).toMatchInlineSnapshot(`
    {
      "blockId": "Table1Id",
      "children": [
        {
          "text": "",
        },
      ],
      "columnId": "Column1Id",
      "id": "nanoid()",
      "type": "smart-ref",
    }
  `);
});

it('migrates old-style smart refs (just col ID) to NEW SMART REFS (blockId + colId)', () => {
  editor.children.push({
    type: ELEMENT_CODE_LINE,
    id: '2',
    children: [
      {
        type: ELEMENT_SMART_REF,
        id: 'nanoid()',
        blockId: 'Column1Id',
        children: [{ text: '' }],
      },
    ],
  } as CodeLineElement);

  Editor.normalize(editor as BaseEditor, { force: true });

  expect(editor.children[2].children[1]).toMatchInlineSnapshot(`
    {
      "blockId": "Table1Id",
      "children": [
        {
          "text": "",
        },
      ],
      "columnId": "Column1Id",
      "id": "nanoid()",
      "type": "smart-ref",
    }
  `);
});
