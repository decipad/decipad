import { createEditor } from 'slate';
import { normalizeCurried } from './normalizeNode';
import { normalizers } from './plugins';
import { ELEMENT_H1 } from '@udecode/plate-heading';
import { ELEMENT_PARAGRAPH } from '@udecode/plate-paragraph';
import type { TEditor } from '@udecode/plate-common';
import { vi, it, expect, describe, beforeEach } from 'vitest';
import {
  DataTabElement,
  ELEMENT_DATA_TAB,
  ELEMENT_TAB,
  ELEMENT_TITLE,
  MARK_MAGICNUMBER,
  ParagraphElement,
  TabElement,
  TitleElement,
} from '@decipad/editor-types';
import { nanoid } from 'nanoid';
import { getExprRef } from '@decipad/computer';

vi.mock('nanoid', () => ({
  nanoid: () => 'mocked-id',
}));

const EXPECTED_NOTEBOOK = [
  {
    children: [
      {
        text: 'Welcome to Decipad!',
      },
    ],
    type: ELEMENT_TITLE,
  },
  {
    type: ELEMENT_DATA_TAB,
    children: [],
  },
  {
    children: [
      {
        children: [
          {
            text: '',
          },
        ],
        type: 'p',
      },
    ],
    type: ELEMENT_TAB,
  },
];

describe('Normalize editor plugins', () => {
  const editor = createEditor() as TEditor;
  editor.normalize = normalizeCurried(editor, normalizers(editor as TEditor));

  it('normalizes empty notebook', () => {
    editor.children = [];
    editor.normalize();

    // Title + DataTab + Tab
    expect(editor.children).toHaveLength(3);
    expect(editor.children).toMatchObject(EXPECTED_NOTEBOOK);
  });

  it('shifts title to the correct place', () => {
    editor.children = [
      {
        type: ELEMENT_DATA_TAB,
        children: [],
      },
      {
        children: [
          {
            children: [
              {
                text: '',
              },
            ],
            type: 'p',
          },
        ],
        type: 'tab',
      },
      {
        children: [
          {
            text: 'Welcome to Decipad!',
          },
        ],
        type: 'title',
      },
    ] as any;
    editor.normalize();

    expect(editor.children).toHaveLength(3);
    expect(editor.children).toMatchObject(EXPECTED_NOTEBOOK);
  });

  it('migrates old notebooks', () => {
    editor.children = [
      {
        type: ELEMENT_H1,
        children: [{ text: 'Old title' }],
      },
      {
        type: ELEMENT_PARAGRAPH,
        children: [{ text: 'Old paragraph' }],
      },
    ] as any;

    editor.normalize();

    expect(editor.children).toHaveLength(3);
    expect(editor.children).toMatchObject([
      {
        children: [
          {
            text: 'Old title',
          },
        ],
        id: 'mocked-id',
        type: 'title',
      },
      {
        type: ELEMENT_DATA_TAB,
        children: [],
      },
      {
        children: [
          {
            children: [
              {
                text: 'Old paragraph',
              },
            ],
            type: 'p',
          },
        ],
        name: 'First tab',
        id: 'mocked-id',
        type: 'tab',
      },
    ]);
  });

  it('fixes different order notebooks', () => {
    editor.children = [
      {
        type: 'tab',
        children: [{ type: 'p', children: [{ text: 'tab paragraph' }] }],
      },
      {
        type: 'title',
        children: [{ text: 'my title' }],
      },
    ] as any;

    editor.normalize();

    expect(editor.children).toMatchObject([
      {
        children: [
          {
            text: 'my title',
          },
        ],
        type: 'title',
      },
      {
        type: ELEMENT_DATA_TAB,
        children: [],
      },
      {
        children: [
          {
            children: [
              {
                text: 'tab paragraph',
              },
            ],
            type: 'p',
          },
        ],
        type: 'tab',
      },
    ]);
  });

  it('only allows one data tab per notebook', () => {
    editor.children = [
      {
        type: 'tab',
        children: [{ type: 'p', children: [{ text: 'tab paragraph' }] }],
      },
      {
        type: ELEMENT_DATA_TAB,
        id: 'first-one',
        children: [],
      },
      {
        type: ELEMENT_DATA_TAB,
        id: 'second-one',
        children: [],
      },
      {
        type: 'title',
        children: [{ text: 'my title' }],
      },
    ] as any;

    editor.normalize();

    expect(editor.children).toMatchInlineSnapshot(`
    [
      {
        "children": [
          {
            "text": "my title",
          },
        ],
        "type": "title",
      },
      {
        "children": [],
        "id": "first-one",
        "type": "data-tab",
      },
      {
        "children": [
          {
            "children": [
              {
                "text": "tab paragraph",
              },
            ],
            "type": "p",
          },
        ],
        "type": "tab",
      },
    ]
  `);
  });

  it('prefer to keep the data tab with most children', () => {
    editor.children = [
      {
        type: 'tab',
        children: [{ type: 'p', children: [{ text: 'tab paragraph' }] }],
      },
      {
        type: ELEMENT_DATA_TAB,
        id: 'first-one',
        children: [],
      },
      {
        type: ELEMENT_DATA_TAB,
        id: 'second-one',
        children: [
          {
            text: 'some claculation',
          },
        ],
      },
      {
        type: 'title',
        children: [{ text: 'my title' }],
      },
    ] as any;

    editor.normalize();

    expect(editor.children).toMatchInlineSnapshot(`
    [
      {
        "children": [
          {
            "text": "my title",
          },
        ],
        "type": "title",
      },
      {
        "children": [
          {
            "text": "some claculation",
          },
        ],
        "id": "second-one",
        "type": "data-tab",
      },
      {
        "children": [
          {
            "children": [
              {
                "text": "tab paragraph",
              },
            ],
            "type": "p",
          },
        ],
        "type": "tab",
      },
    ]
  `);
  });

  it('keeps the children from a data tab that is removed', () => {
    editor.children = [
      {
        type: 'tab',
        children: [{ type: 'p', children: [{ text: 'tab paragraph' }] }],
      },
      {
        type: ELEMENT_DATA_TAB,
        id: 'first-one',
        children: [
          {
            id: '1',
            text: 'more calculations',
          },
          {
            id: '2',
            text: 'even more calculations',
          },
        ],
      },
      {
        type: ELEMENT_DATA_TAB,
        id: 'second-one',
        children: [
          {
            id: '3',
            text: 'some claculation',
          },
        ],
      },
      {
        type: 'title',
        children: [{ text: 'my title' }],
      },
    ] as any;

    editor.normalize();

    expect(editor.children).toMatchObject([
      {
        children: [
          {
            text: 'my title',
          },
        ],
        type: 'title',
      },
      {
        children: [
          {
            id: '3',
            text: 'some claculation',
          },
          {
            id: '1',
            text: 'more calculations',
          },
          {
            id: '2',
            text: 'even more calculations',
          },
        ],
        id: 'first-one',
        type: 'data-tab',
      },
      {
        children: [
          {
            children: [
              {
                text: 'tab paragraph',
              },
            ],
            type: 'p',
          },
        ],
        type: 'tab',
      },
    ]);
  });

  it('Merges all children from all data tabs regarless of position.', () => {
    editor.children = [
      {
        type: 'tab',
        children: [{ type: 'p', children: [{ text: 'tab paragraph' }] }],
      },
      {
        type: ELEMENT_DATA_TAB,
        id: 'first-one',
        children: [
          {
            id: '1',
            text: 'more calculations',
          },
          {
            id: '2',
            text: 'even more calculations',
          },
        ],
      },
      {
        type: ELEMENT_DATA_TAB,
        id: 'second-one',
        children: [
          {
            id: '3',
            text: 'some claculation',
          },
        ],
      },
      {
        type: 'title',
        children: [{ text: 'my title' }],
      },
      {
        type: ELEMENT_DATA_TAB,
        id: 'third-one',
        children: [
          {
            id: '4',
            text: '4',
          },
          {
            id: '5',
            text: '5',
          },
          {
            id: '6',
            text: '6',
          },
          {
            id: '7',
            text: '7',
          },
        ],
      },
    ] as any;

    editor.normalize();

    expect(editor.children).toMatchObject([
      {
        children: [
          {
            text: 'my title',
          },
        ],
        type: 'title',
      },
      {
        children: [
          {
            id: '3',
            text: 'some claculation',
          },
          {
            id: '3',
            text: 'some claculation',
          },
          {
            id: '2',
            text: 'even more calculations',
          },
          {
            id: '1',
            text: 'more calculations',
          },
          {
            id: '4',
            text: '4',
          },
          {
            id: '5',
            text: '5',
          },
          {
            id: '6',
            text: '6',
          },
          {
            id: '7',
            text: '7',
          },
        ],
        id: 'third-one',
        type: 'data-tab',
      },
      {
        children: [
          {
            children: [
              {
                text: 'tab paragraph',
              },
            ],
            type: 'p',
          },
        ],
        type: 'tab',
      },
    ]);
  });
});

describe('Migrate inline number expressions', () => {
  let counter = 0;
  const idGenerator = () => {
    return (counter++).toString();
  };

  const editor = createEditor() as TEditor;
  editor.normalize = normalizeCurried(
    editor,
    normalizers(editor as TEditor, idGenerator)
  );
  editor.normalize();

  beforeEach(() => {
    editor.children = [];
    editor.normalize();
  });

  it('migrates single inline number expressions to data tab', () => {
    editor.apply({
      type: 'insert_node',
      path: [2, 0],
      node: {
        id: nanoid(),
        type: ELEMENT_PARAGRAPH,
        children: [
          { text: 'Here is an inline number: ' },
          { text: '5 + 1', [MARK_MAGICNUMBER]: true },
        ],
      } satisfies ParagraphElement,
    });

    expect(editor.children).toMatchObject([
      {
        children: [
          {
            text: 'Welcome to Decipad!',
          },
        ],
        id: 'mocked-id',
        type: 'title',
      },
      {
        children: [
          {
            children: [
              {
                children: [
                  {
                    text: expect.any(String),
                  },
                ],
                id: '1',
                type: 'structured_varname',
              },
              {
                children: [
                  {
                    text: '5 + 1',
                  },
                ],
                id: '2',
                type: 'code_line_v2_code',
              },
            ],
            id: '0',
            type: 'data-tab-children',
          },
        ],
        id: 'mocked-id',
        type: 'data-tab',
      },
      {
        children: [
          {
            children: [
              {
                text: 'Here is an inline number: ',
              },
              {
                magicnumberz: true,
                text: 'exprRef_0',
              },
            ],
            id: 'mocked-id',
            type: 'p',
          },
          {
            children: [
              {
                text: '',
              },
            ],
            type: 'p',
          },
        ],
        id: 'mocked-id',
        name: 'First tab',
        type: 'tab',
      },
    ]);
  });

  it('migrates multiple inline numbers only if they arent exprRefs', () => {
    editor.withoutNormalizing(() => {
      editor.apply({
        type: 'insert_node',
        path: [2, 0],
        node: {
          id: nanoid(),
          type: ELEMENT_PARAGRAPH,
          children: [
            { text: 'Here is an inline number: ' },
            { text: '5 + 1', [MARK_MAGICNUMBER]: true },
            { text: 'and here is another one ' },
            { text: '100 - 200 + 2', [MARK_MAGICNUMBER]: true },
            { text: 'but the next one shouldnt normalize away' },
            { text: getExprRef('something'), [MARK_MAGICNUMBER]: true },
          ],
        } satisfies ParagraphElement,
      });
    });

    expect(editor.children).toMatchObject([
      {
        children: [
          {
            text: 'Welcome to Decipad!',
          },
        ],
        id: 'mocked-id',
        type: 'title',
      },
      {
        children: [
          {
            children: [
              {
                children: [
                  {
                    text: expect.any(String),
                  },
                ],
                id: '7',
                type: 'structured_varname',
              },
              {
                children: [
                  {
                    text: '100 - 200 + 2',
                  },
                ],
                id: '8',
                type: 'code_line_v2_code',
              },
            ],
            id: '6',
            type: 'data-tab-children',
          },
          {
            children: [
              {
                children: [
                  {
                    text: expect.any(String),
                  },
                ],
                id: '4',
                type: 'structured_varname',
              },
              {
                children: [
                  {
                    text: '5 + 1',
                  },
                ],
                id: '5',
                type: 'code_line_v2_code',
              },
            ],
            id: '3',
            type: 'data-tab-children',
          },
        ],
        id: 'mocked-id',
        type: 'data-tab',
      },
      {
        children: [
          {
            children: [
              {
                text: 'Here is an inline number: ',
              },
              {
                magicnumberz: true,
                text: 'exprRef_3',
              },
              {
                text: 'and here is another one ',
              },
              {
                magicnumberz: true,
                text: 'exprRef_6',
              },
              {
                text: 'but the next one shouldnt normalize away',
              },
              {
                magicnumberz: true,
                text: 'exprRef_something',
              },
            ],
            id: 'mocked-id',
            type: 'p',
          },
          {
            children: [
              {
                text: '',
              },
            ],
            type: 'p',
          },
        ],
        id: 'mocked-id',
        name: 'First tab',
        type: 'tab',
      },
    ]);
  });
});

describe('Weird/broken notebooks', () => {
  const editor = createEditor() as TEditor;
  editor.normalize = normalizeCurried(editor, normalizers(editor as TEditor));

  it('fixes out of order elements', () => {
    const BROKEN_NOTEBOOK = [
      {
        id: 'title',
        type: 'title',
        children: [{ text: 'title' }],
      } satisfies TitleElement,
      {
        id: 'data-tab',
        type: 'data-tab',
        children: [],
      } satisfies DataTabElement,
      {
        id: 'p',
        type: 'p',
        children: [{ text: 'this is a paragraph' }],
      } satisfies ParagraphElement,
      {
        id: 'tab',
        type: 'tab',
        name: 'tab',
        children: [
          {
            id: 'p-2',
            type: 'p',
            children: [{ text: 'paragraph in tab' }],
          },
        ],
      } satisfies TabElement,
    ];

    editor.children = BROKEN_NOTEBOOK;
    editor.normalize();

    expect(editor.children).toMatchInlineSnapshot(`
    [
      {
        "children": [
          {
            "text": "title",
          },
        ],
        "id": "title",
        "type": "title",
      },
      {
        "children": [],
        "id": "data-tab",
        "type": "data-tab",
      },
      {
        "children": [
          {
            "children": [
              {
                "text": "paragraph in tab",
              },
            ],
            "id": "p-2",
            "type": "p",
          },
          {
            "children": [
              {
                "text": "this is a paragraph",
              },
            ],
            "id": "p",
            "type": "p",
          },
        ],
        "id": "tab",
        "name": "tab",
        "type": "tab",
      },
    ]
  `);
  });
});

it('fixes out of order elements', () => {
  const BROKEN_NOTEBOOK = [
    {
      id: 'title',
      type: 'title',
      children: [{ text: 'title' }],
    } satisfies TitleElement,
    {
      id: 'data-tab',
      type: 'data-tab',
      children: [],
    } satisfies DataTabElement,
    {
      id: 'p',
      type: 'p',
      children: [{ text: 'this is a paragraph' }],
    } satisfies ParagraphElement,
    {
      id: 'tab',
      type: 'tab',
      name: 'tab',
      children: [
        {
          id: 'p-2',
          type: 'p',
          children: [{ text: 'paragraph in tab' }],
        },
      ],
    } satisfies TabElement,
  ];

  editor.children = BROKEN_NOTEBOOK;
  editor.normalize();

  expect(editor.children).toMatchInlineSnapshot(`
    [
      {
        "children": [
          {
            "text": "title",
          },
        ],
        "id": "title",
        "type": "title",
      },
      {
        "children": [],
        "id": "data-tab",
        "type": "data-tab",
      },
      {
        "children": [
          {
            "children": [
              {
                "text": "paragraph in tab",
              },
            ],
            "id": "p-2",
            "type": "p",
          },
          {
            "children": [
              {
                "text": "this is a paragraph",
              },
            ],
            "id": "p",
            "type": "p",
          },
        ],
        "id": "tab",
        "name": "tab",
        "type": "tab",
      },
    ]
  `);
});
