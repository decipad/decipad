import { EditorController } from '@decipad/notebook-tabs';
import { callAction } from '../callAction';
import {
  ELEMENT_TABLE,
  ELEMENT_TABLE_CAPTION,
  ELEMENT_TABLE_VARIABLE_NAME,
  ELEMENT_TH,
  ELEMENT_TR,
  MyEditor,
} from '@decipad/editor-types';
import {
  type RemoteComputer,
  getRemoteComputer,
} from '@decipad/remote-computer';
import { updateTableCell } from './updateTableCell';

describe('updateTableCell', () => {
  let editor: EditorController;
  let subEditor: MyEditor;
  let computer: RemoteComputer;

  beforeEach(() => {
    editor = new EditorController('id');
    editor.forceNormalize();
    subEditor = editor.getTabEditorAt(0);
    computer = getRemoteComputer();
  });

  it('needs arguments', async () => {
    await expect(() =>
      callAction({
        editor,
        subEditor,
        computer,
        action: updateTableCell,
        params: {},
      })
    ).rejects.toMatchInlineSnapshot(`
      [Error: Error in key "tableId": Required
      Error in key "columnName": Required
      Error in key "rowIndex": Required
      Error in key "newCellContent": Required]
    `);
  });

  it('throw if cannot find', async () => {
    await expect(() =>
      callAction({
        editor,
        subEditor,
        computer,
        action: updateTableCell,
        params: {
          tableId: 'does',
          columnName: 'not',
          rowIndex: 10,
          newCellContent: 'exist',
        },
      })
    ).rejects.toMatchInlineSnapshot(
      `[Error: Could not find an element with id does]`
    );
  });

  it('errors if cannot find column', async () => {
    subEditor.apply({
      type: 'insert_node',
      path: [0],
      node: {
        type: ELEMENT_TABLE,
        id: 'tableid',
        children: [
          {
            type: ELEMENT_TABLE_CAPTION,
            children: [
              {
                type: ELEMENT_TABLE_VARIABLE_NAME,
                children: [{ text: 'tablename' }],
              },
            ],
          },
          {
            type: ELEMENT_TABLE_CAPTION,
            children: [{ text: 'tablename' }],
          },
        ],
      },
    });
    await expect(() =>
      callAction({
        editor,
        subEditor,
        computer,
        action: updateTableCell,
        params: {
          tableId: 'tableid',
          columnName: 'not',
          rowIndex: 10,
          newCellContent: 'exist',
        },
      })
    ).rejects.toMatchInlineSnapshot(
      `[Error: That table does not have a column named "not"]`
    );
  });

  it('works', async () => {
    subEditor.apply({
      type: 'insert_node',
      path: [0],
      node: {
        type: ELEMENT_TABLE,
        id: 'tableid',
        children: [
          {
            type: ELEMENT_TABLE_CAPTION,
            id: 'tablecaptionid',
            children: [
              {
                type: ELEMENT_TABLE_VARIABLE_NAME,
                id: 'tablevarnameid',
                children: [{ text: 'tablename' }],
              },
            ],
          },
          {
            type: ELEMENT_TR,
            id: 'firstrowid',
            children: [
              {
                type: ELEMENT_TH,
                id: 'firstcolid',
                cellType: { kind: 'unknown' },
                children: [
                  {
                    text: 'Column1',
                  },
                ],
              },
              {
                type: ELEMENT_TH,
                id: 'secondcolid',
                cellType: { kind: 'unknown' },
                children: [
                  {
                    text: 'Column2',
                  },
                ],
              },
              {
                type: ELEMENT_TH,
                id: 'secondcolid',
                cellType: { kind: 'unknown' },
                children: [
                  {
                    text: 'Column3',
                  },
                ],
              },
            ],
          },
        ],
      },
    });
    await callAction({
      editor,
      subEditor,
      computer,
      action: updateTableCell,
      params: {
        tableId: 'tableid',
        columnName: 'Column2',
        rowIndex: 0,
        newCellContent: 'new cell content',
      },
    });
    expect(subEditor.children).toMatchObject([
      {
        children: [
          {
            children: [
              {
                children: [
                  {
                    text: 'tablename',
                  },
                ],
                id: 'tablevarnameid',
                type: 'table-var-name',
              },
            ],
            id: 'tablecaptionid',
            type: 'table-caption',
          },
          {
            children: [
              {
                cellType: {
                  kind: 'unknown',
                },
                children: [
                  {
                    text: 'Column1',
                  },
                ],
                id: 'firstcolid',
                type: 'th',
              },
              {
                cellType: {
                  kind: 'unknown',
                },
                children: [
                  {
                    text: 'Column2',
                  },
                ],
                id: 'secondcolid',
                type: 'th',
              },
              {
                cellType: {
                  kind: 'unknown',
                },
                children: [
                  {
                    text: 'Column3',
                  },
                ],
                id: 'secondcolid',
                type: 'th',
              },
            ],
            id: 'firstrowid',
            type: 'tr',
          },
          {
            children: [
              {
                children: [
                  {
                    text: '',
                  },
                ],
                type: 'td',
              },
              {
                children: [
                  {
                    text: 'new cell content',
                  },
                ],
                type: 'td',
              },
              {
                children: [
                  {
                    text: '',
                  },
                ],
                type: 'td',
              },
            ],
            type: 'tr',
          },
        ],
        id: 'tableid',
        type: 'table',
      },
      {
        children: [
          {
            text: '',
          },
        ],
        type: 'p',
      },
    ]);
  });
});
