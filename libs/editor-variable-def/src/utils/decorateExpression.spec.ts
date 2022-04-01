import { ELEMENT_EXPRESSION } from '@decipad/editor-types';
import { Computer } from '@decipad/language';
import { PlateEditor, WithPlatePlugin } from '@udecode/plate';
import { decorateExpression } from './decorateExpression';

it('decorates code line', () => {
  const node = {
    type: ELEMENT_EXPRESSION,
    children: [
      {
        text: '123 bananas',
      },
    ],
  };
  const path = [0];
  expect(
    decorateExpression(new Computer())(
      {} as unknown as PlateEditor,
      {} as unknown as WithPlatePlugin
    )([node, path])
  ).toMatchInlineSnapshot(`
    Array [
      Object {
        "anchor": Object {
          "offset": 0,
          "path": Array [
            0,
            0,
          ],
        },
        "code_syntax": true,
        "focus": Object {
          "offset": 3,
          "path": Array [
            0,
            0,
          ],
        },
        "tokenType": "number",
      },
      Object {
        "anchor": Object {
          "offset": 3,
          "path": Array [
            0,
            0,
          ],
        },
        "code_syntax": true,
        "focus": Object {
          "offset": 4,
          "path": Array [
            0,
            0,
          ],
        },
        "tokenType": "ws",
      },
      Object {
        "anchor": Object {
          "offset": 4,
          "path": Array [
            0,
            0,
          ],
        },
        "code_syntax": true,
        "focus": Object {
          "offset": 11,
          "path": Array [
            0,
            0,
          ],
        },
        "tokenType": "identifier",
      },
    ]
    `);
});
