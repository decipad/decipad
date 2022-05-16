import {
  ELEMENT_BLOCKQUOTE,
  ELEMENT_LIC,
  ELEMENT_LINK,
  ELEMENT_PARAGRAPH,
  markKinds,
  MyElement,
} from '@decipad/editor-types';
import {
  createPlateEditor,
  normalizeEditor,
  TEditor,
  TElement,
  Value,
} from '@udecode/plate';
import { createNormalizeRichTextBlockPlugin } from './createNormalizeRichTextBlockPlugin';

let editor: TEditor<Value>;
beforeEach(() => {
  editor = createPlateEditor({
    plugins: [createNormalizeRichTextBlockPlugin()],
  });
});

describe.each([ELEMENT_PARAGRAPH, ELEMENT_BLOCKQUOTE, ELEMENT_LIC] as const)(
  'a %s text block',
  (type) => {
    it('cannot have extra properties', () => {
      editor.children = [
        { type, id: '42', children: [{ text: '' }], extra: true } as TElement,
      ];
      normalizeEditor(editor, { force: true });
      expect(editor.children).toEqual([
        { type, id: '42', children: expect.anything() },
      ] as MyElement[]);
    });

    it('can contain plain text', () => {
      editor.children = [
        {
          type,
          id: 'id',
          children: [{ text: '' }],
        } as TElement,
      ];
      normalizeEditor(editor, { force: true });
      expect(editor.children).toEqual([
        {
          type,
          id: 'id',
          children: [{ text: '' }],
        },
      ] as MyElement[]);
    });
    it('can contain rich text', () => {
      editor.children = [
        {
          type,
          id: 'id',
          children: [{ text: '', [markKinds.MARK_BOLD]: true }],
        } as TElement,
      ];
      normalizeEditor(editor, { force: true });
      expect(editor.children).toEqual([
        {
          type,
          id: 'id',
          children: [{ text: '', [markKinds.MARK_BOLD]: true }],
        },
      ]);
    });
    it('can contain link elements', () => {
      editor.children = [
        {
          type,
          id: 'id',
          children: [
            {
              type: ELEMENT_LINK,
              id: 'id',
              url: 'https://example.com',
              children: [{ text: '' }],
            },
          ],
        } as TElement,
      ];
      normalizeEditor(editor, { force: true });
      expect(editor.children).toEqual([
        {
          type,
          id: 'id',
          children: [
            {
              type: ELEMENT_LINK,
              id: 'id',
              url: 'https://example.com',
              children: [{ text: '' }],
            },
          ],
        },
      ]);
    });

    it('cannot contain other blocks', () => {
      editor.children = [
        {
          type,
          id: 'id',
          children: [{ type: ELEMENT_PARAGRAPH, children: [{ text: '' }] }],
        } as TElement,
      ];
      normalizeEditor(editor, { force: true });
      expect(editor.children).toEqual([
        {
          type,
          id: 'id',
          children: [{ text: '' }],
        },
      ]);
    });
  }
);
