import { disable } from '@decipad/feature-flags';
import { getDefined } from '@decipad/utils';
import { TElement } from '@udecode/plate';
import waitForExpect from 'wait-for-expect';
import { createDocSyncEditor, DocSyncEditor } from '.';
import { EditorController } from '@decipad/notebook-tabs';

describe('pad editor persistence', () => {
  let editor: DocSyncEditor;
  let onLoadedImpl: ((source: string) => void) | undefined;
  const onLoaded = (source: string) => {
    if (onLoadedImpl) {
      onLoadedImpl(source);
    }
  };
  let onSavedImpl: ((source: string) => void) | undefined;
  const onSaved = (source: string) => {
    if (onSavedImpl) {
      onSavedImpl(source);
    }
  };

  beforeAll(() => {
    editor = createDocSyncEditor('docid', {
      protocolVersion: 2,
      ws: false,
      controller: new EditorController('id', []),
    });
    editor.onLoaded(onLoaded);
    editor.onSaved(onSaved);
  });

  beforeEach(() => {
    disable('POPULATED_NEW_NOTEBOOK');
  });

  afterEach(() => {
    onLoadedImpl = undefined;
    onSavedImpl = undefined;
  });

  test('loads', async () => {
    let loaded = editor.isLoadedLocally;
    onLoadedImpl = (source: string) => {
      expect(source).toBe('local');
      loaded = true;
    };

    await waitForExpect(() => {
      expect(loaded).toBe(true);
    });
  });

  test('Saves some small changes', async () => {
    let saved = false;
    onSavedImpl = (source: string) => {
      expect(source).toBe('local');
      saved = true;
    };
    const e = getDefined(editor);

    const title = 'My Title';

    e.editorController.Loaded(true);

    e.editorController.apply({
      type: 'insert_node',
      path: [0],
      node: {
        type: 'title',
        id: 'titleID',
        children: [{ text: title }],
      },
    });

    expect(e.editorController.children).toMatchObject([
      {
        children: [
          {
            text: title,
          },
        ],
        type: 'title',
      },
    ]);

    e.editorController.apply({
      type: 'insert_text',
      path: [0, 0],
      offset: 0,
      text: 'docsync ',
    });

    expect(e.editorController.children).toMatchObject([
      {
        children: [
          {
            text: `docsync ${title}`,
          },
        ],
        type: 'title',
      },
    ]);

    e.destroy();
  });

  test('loads document as was saved', async () => {
    let loaded = false;
    const onLoaded2 = (source: string) => {
      expect(source).toBe('local');
      loaded = true;
    };
    const editor2 = createDocSyncEditor('docid', {
      ws: false,
      controller: new EditorController('id', []),
      protocolVersion: 2,
    });
    editor2.onLoaded(onLoaded2);

    await waitForExpect(() => {
      expect(loaded).toBe(true);
    });

    expect(editor2.editorController.children).toMatchObject([
      {
        children: [
          {
            text: 'A new string of text to be inserted.',
          },
        ],
      },
      {
        children: [
          {
            text: 'Welcome to Decipad!',
          },
        ],
        type: 'h1',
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
