import { createEditor } from 'slate';
import { normalizeCurried } from './normalizeNode';
import { normalizers } from './plugins';
import { ELEMENT_H1 } from '@udecode/plate-heading';
import { ELEMENT_PARAGRAPH } from '@udecode/plate-paragraph';
import type { TEditor } from '@udecode/plate-common';
import { vi, it, expect } from 'vitest';
import {
  ELEMENT_DATA_TAB,
  ELEMENT_TAB,
  ELEMENT_TITLE,
} from '@decipad/editor-types';

vi.mock('nanoid', () => ({
  nanoid: () => 'mocked-id',
}));

const editor = createEditor() as TEditor;
editor.normalize = normalizeCurried(editor, normalizers(editor as TEditor));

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
