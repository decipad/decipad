/* eslint-disable no-await-in-loop */
import { Computer } from '@decipad/computer';
import { MyEditor } from '@decipad/editor-types';
import { createEditor, Editor } from 'slate';
import { timeout } from '@decipad/utils';
import { randomChangesToEditor } from '@decipad/docsync/utils';
import { connectEditorChangesToComputer } from './connectEditorChangesToComputer';
import { NotebookResults } from '../../computer/src/types';

describe('connectEditorChangesToComputer', () => {
  it('works', async () => {
    const editor = createEditor();
    const computer = new Computer();

    let results: NotebookResults | undefined;

    computer.results$.observe().subscribe((newResults) => {
      results = newResults;
    });

    connectEditorChangesToComputer(editor as MyEditor, computer);

    await inflictChangesToEditor(editor);

    expect(results).toMatchInlineSnapshot(`
      Object {
        "blockResults": Object {},
        "indexLabels": Map {},
      }
    `);
  }, 30000);
});

const randomTimeoutMs = () => Math.floor(Math.random() * 100);

const randomChangeToEditor = async (editor: Editor): Promise<number> => {
  const changeCount = Math.floor(Math.random() * 5);

  await randomChangesToEditor(editor as MyEditor, changeCount);

  return changeCount;
};

const inflictChangesToEditor = async (editor: Editor, maxChangeCount = 10) => {
  for (let i = 0; i < maxChangeCount; ) {
    await timeout(randomTimeoutMs());
    i += await randomChangeToEditor(editor);
  }
};
