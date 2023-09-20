import { ELEMENT_H1, ELEMENT_PARAGRAPH } from '@decipad/editor-types';
import { suggestEditorChanges } from './suggestEditorChanges';

describe('suggestEditorChanges', () => {
  it('returns no operations on similar documents', () => {
    expect(
      suggestEditorChanges(
        {
          children: [
            { id: 'id1', type: ELEMENT_H1, children: [{ text: 'title here' }] },
          ],
        },
        {
          children: [
            { id: 'id1', type: ELEMENT_H1, children: [{ text: 'title here' }] },
          ],
        }
      )
    ).toHaveLength(0);
  });

  it('can change text', () => {
    expect(
      suggestEditorChanges(
        {
          children: [
            { id: 'id1', type: ELEMENT_H1, children: [{ text: 'title here' }] },
          ],
        },
        {
          children: [
            {
              id: 'id1',
              type: ELEMENT_H1,
              children: [{ text: 'title changed' }],
            },
          ],
        }
      )
    ).toMatchInlineSnapshot(`
      [
        {
          "offset": 0,
          "path": [
            0,
            0,
          ],
          "text": "title here",
          "type": "remove_text",
        },
        {
          "offset": 0,
          "path": [
            0,
            0,
          ],
          "text": "title changed",
          "type": "insert_text",
        },
      ]
    `);
  });

  it('can add an element', () => {
    expect(
      suggestEditorChanges(
        {
          children: [
            { id: 'id1', type: ELEMENT_H1, children: [{ text: 'title here' }] },
            {
              id: 'id2',
              type: ELEMENT_PARAGRAPH,
              children: [{ text: 'paragraph here' }],
            },
          ],
        },
        {
          children: [
            {
              id: 'id1',
              type: ELEMENT_H1,
              children: [{ text: 'title here' }],
            },
            {
              id: 'id3',
              type: ELEMENT_PARAGRAPH,
              children: [{ text: 'new paragraph here' }],
            },
            {
              id: 'id2',
              type: ELEMENT_PARAGRAPH,
              children: [{ text: 'paragraph here' }],
            },
          ],
        }
      )
    ).toMatchInlineSnapshot(`
      [
        {
          "node": {
            "children": [
              {
                "text": "new paragraph here",
              },
            ],
            "id": "id3",
            "type": "p",
          },
          "path": [
            1,
          ],
          "type": "insert_node",
        },
      ]
    `);
  });

  it('can remove an element', () => {
    expect(
      suggestEditorChanges(
        {
          children: [
            {
              id: 'id1',
              type: ELEMENT_H1,
              children: [{ text: 'title here' }],
            },
            {
              id: 'id2',
              type: ELEMENT_PARAGRAPH,
              children: [{ text: 'new paragraph here' }],
            },
            {
              id: 'id3',
              type: ELEMENT_PARAGRAPH,
              children: [{ text: 'paragraph here' }],
            },
          ],
        },
        {
          children: [
            {
              id: 'id1',
              type: ELEMENT_H1,
              children: [{ text: 'title here' }],
            },
            {
              id: 'id3',
              type: ELEMENT_PARAGRAPH,
              children: [{ text: 'paragraph here' }],
            },
          ],
        }
      )
    ).toMatchInlineSnapshot(`
      [
        {
          "node": {
            "children": [
              {
                "text": "new paragraph here",
              },
            ],
            "id": "id2",
            "type": "p",
          },
          "path": [
            1,
          ],
          "type": "remove_node",
        },
      ]
    `);
  });

  it('can move an element', () => {
    expect(
      suggestEditorChanges(
        {
          children: [
            {
              id: 'id1',
              type: ELEMENT_H1,
              children: [{ text: 'title here' }],
            },
            {
              id: 'id2',
              type: ELEMENT_PARAGRAPH,
              children: [{ text: 'new paragraph here' }],
            },
            {
              id: 'id3',
              type: ELEMENT_PARAGRAPH,
              children: [{ text: 'paragraph here' }],
            },
          ],
        },
        {
          children: [
            {
              id: 'id1',
              type: ELEMENT_H1,
              children: [{ text: 'title here' }],
            },
            {
              id: 'id3',
              type: ELEMENT_PARAGRAPH,
              children: [{ text: 'paragraph here' }],
            },
            {
              id: 'id2',
              type: ELEMENT_PARAGRAPH,
              children: [{ text: 'new paragraph here' }],
            },
          ],
        }
      )
    ).toMatchInlineSnapshot(`
      [
        {
          "newPath": [
            1,
          ],
          "path": [
            2,
          ],
          "type": "move_node",
        },
      ]
    `);
  });
});
