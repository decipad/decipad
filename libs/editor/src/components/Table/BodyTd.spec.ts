import { createEditor } from 'slate';
import { InteractiveTable } from '../../plugins/InteractiveTable/table';
import {
  createTableWithTypeAndData,
  simplifyTable,
} from '../../test-utils/table';
import { validateNumber } from './BodyTd';

describe('validateNumber', () => {
  it('clears non-numeric cells if the type is number', () => {
    const editor = createEditor();
    editor.children = [
      createTableWithTypeAndData({ kind: 'number', unit: null }, [
        'invalidnum',
        '123',
      ]),
    ];

    validateNumber(editor, [0, 2, 0, 0]);

    expect(simplifyTable(editor.children[0] as InteractiveTable))
      .toMatchInlineSnapshot(`
        Array [
          "Col 1",
          "",
          "123",
        ]
      `);
  });
});
