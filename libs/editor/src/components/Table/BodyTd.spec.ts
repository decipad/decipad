import { createEditor } from 'slate';
import { InteractiveTable } from '../../plugins/InteractiveTable/table';
import {
  createTableWithTypeAndData,
  stringifyTable,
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

    expect(stringifyTable(editor.children[0] as InteractiveTable))
      .toMatchInlineSnapshot(`
        "'Col 1'
        --
        ''
        '123'"
      `);
  });
});
