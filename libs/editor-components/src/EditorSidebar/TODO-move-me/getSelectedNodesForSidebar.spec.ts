import { expect, beforeEach, describe, it } from 'vitest';
import {
  ELEMENT_LAYOUT,
  ELEMENT_PARAGRAPH,
  LayoutElement,
  MyEditor,
  MyText,
  ParagraphElement,
  createMyPlateEditor,
} from '@decipad/editor-types';
import { getSelectedNodesForSidebar } from './getSelectedNodesForSidebar';

type SimpleParagraphElement = ParagraphElement & {
  children: [MyText];
};

let editor: MyEditor & {
  children: [
    SimpleParagraphElement,
    SimpleParagraphElement,
    LayoutElement & {
      children: [SimpleParagraphElement, SimpleParagraphElement];
    }
  ];
};

beforeEach(() => {
  editor = createMyPlateEditor() as any;
  editor.children = [
    {
      type: ELEMENT_PARAGRAPH,
      id: 'paragraph-1',
      children: [{ text: 'Paragraph 1' }],
    },
    {
      type: ELEMENT_PARAGRAPH,
      id: 'paragraph-2',
      children: [{ text: 'Paragraph 2' }],
    },
    {
      type: ELEMENT_LAYOUT,
      id: 'layout',
      children: [
        {
          type: ELEMENT_PARAGRAPH,
          id: 'column-1',
          children: [{ text: 'Column 1' }],
        },
        {
          type: ELEMENT_PARAGRAPH,
          id: 'column-2',
          children: [{ text: 'Column 2' }],
        },
      ],
    },
  ];
});

const paragraph1 = () => editor.children[0];
const paragraph1Text = () => paragraph1().children[0];
const paragraph2 = () => editor.children[1];
const paragraph2Text = () => paragraph2().children[0];
const layout = () => editor.children[2];
const column1 = () => layout().children[0];
const column1Text = () => column1().children[0];
const column2 = () => layout().children[1];
const column2Text = () => column2().children[0];

describe('getSelectedNodesForSidebar', () => {
  it('returns no nodes when no blocks are selected and selection is null', () => {
    expect(getSelectedNodesForSidebar(editor, [])).toHaveLength(0);
  });

  describe('slate selection', () => {
    it('returns all ancestors of selection when selection is collapsed', () => {
      const point = { path: [2, 1, 0], offset: 0 };
      editor.selection = { anchor: point, focus: point };
      expect(new Set(getSelectedNodesForSidebar(editor, []))).toMatchObject(
        new Set([column2Text(), column2(), layout()])
      );
    });

    it('returns all nodes touching the selection when selection is expanded', () => {
      editor.selection = {
        anchor: { path: [0, 0], offset: 3 },
        focus: { path: [2, 0, 0], offset: 1 },
      };
      expect(new Set(getSelectedNodesForSidebar(editor, []))).toMatchObject(
        new Set([
          paragraph1Text(),
          paragraph1(),
          paragraph2Text(),
          paragraph2(),
          column1Text(),
          column1(),
          layout(),
        ])
      );
    });
  });

  describe('block selection', () => {
    it('returns selected blocks and their descendants', () => {
      expect(
        new Set(getSelectedNodesForSidebar(editor, ['layout']))
      ).toMatchObject(
        new Set([layout(), column1(), column1Text(), column2(), column2Text()])
      );
    });

    it('does not return ancestors of selected blocks', () => {
      expect(
        new Set(getSelectedNodesForSidebar(editor, ['column-1']))
      ).toMatchObject(new Set([column1(), column1Text()]));
    });
  });
});
