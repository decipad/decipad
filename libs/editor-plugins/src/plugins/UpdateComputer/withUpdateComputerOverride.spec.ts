import type { MyEditor } from '@decipad/editor-types';
import {
  ELEMENT_CODE_LINE,
  ELEMENT_H1,
  ELEMENT_PARAGRAPH,
  createMyPlateEditor,
} from '@decipad/editor-types';
import { timeout } from '@decipad/utils';
import { insertNodes, removeNodes, setNodes } from '@udecode/plate-common';
import { setupDeciNumberSnapshotSerializer } from '@decipad/number';
import type { Computer } from '@decipad/computer-interfaces';
import { withUpdateComputerOverride } from './withUpdateComputerOverride';
import { getComputer } from '@decipad/computer';

setupDeciNumberSnapshotSerializer();

describe('withUpdateComputerOverride', () => {
  let editor: MyEditor;
  let computer: Computer;
  beforeEach(() => {
    const ed = createMyPlateEditor();
    ed.children = [
      { type: ELEMENT_H1, children: [{ text: 'title' }], id: 'id1' },
      {
        type: ELEMENT_PARAGRAPH,
        children: [{ text: 'first paragraph' }],
        id: 'id2',
      },
      {
        type: ELEMENT_CODE_LINE,
        children: [{ text: '_A = 1' }],
        id: 'id3',
      },
    ];
    editor = ed as MyEditor;

    computer = getComputer();
    withUpdateComputerOverride(computer, { debounceEditorChangesMs: 100 })(
      editor
    );
  });

  it('pushes compute on initialization', async () => {
    await timeout(1000);
    expect(computer.results.getValue().blockResults).toMatchInlineSnapshot(`
      {
        "id3": {
          "epoch": 1n,
          "id": "id3",
          "result": {
            "type": {
              "kind": "number",
              "unit": null,
            },
            "value": DeciNumber {
              "d": 1n,
              "infinite": false,
              "n": 1n,
              "s": 1n,
            },
          },
          "type": "computer-result",
          "usedNames": [],
          "visibleVariables": {
            "global": Set {
              "exprRef_id3",
              "_A",
            },
            "local": Set {},
          },
        },
      }
    `);
  });

  it('allows adding code elements', async () => {
    await timeout(1000);
    insertNodes(editor, [
      {
        type: ELEMENT_CODE_LINE,
        children: [{ text: '_B = 2' }],
        id: 'id4',
      },
    ]);
    insertNodes(editor, [
      {
        type: ELEMENT_CODE_LINE,
        children: [{ text: '_C = _A + _B' }],
        id: 'id5',
      },
    ]);
    await timeout(1000);
    expect(computer.results.getValue().blockResults).toMatchInlineSnapshot(
      `{}`
    );
  });

  it('allows removing code elements', async () => {
    await timeout(200);
    insertNodes(editor, [
      {
        type: ELEMENT_CODE_LINE,
        children: [{ text: '_B = 2' }],
        id: 'id4',
      },
    ]);
    insertNodes(editor, [
      {
        type: ELEMENT_CODE_LINE,
        children: [{ text: '_C = _A + _B' }],
        id: 'id5',
      },
    ]);
    await timeout(200);
    removeNodes(editor, { at: [2] });
    await timeout(200);
    expect(computer.results.getValue().blockResults).toMatchInlineSnapshot(
      `{}`
    );
  });

  it('allows changing ids of code elements', async () => {
    await timeout(500);
    setNodes(editor, { id: 'id3-new' }, { at: [2] });
    await timeout(500);
    expect(computer.results.getValue().blockResults).toMatchInlineSnapshot(
      `{}`
    );
  });
});
