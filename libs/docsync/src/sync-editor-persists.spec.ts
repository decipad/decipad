import { createEditor } from 'slate';
import waitForExpect from 'wait-for-expect';
import { getDefined, timeout } from '@decipad/utils';
import { withDocSync, DocSyncEditor } from '.';

describe('pad editor persistence', () => {
  let editor: DocSyncEditor | undefined;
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

  let onChangeImpl: (() => void) | undefined;
  const onChange = () => {
    if (onChangeImpl) {
      onChangeImpl();
    }
  };

  beforeAll(() => {
    editor = withDocSync(createEditor(), 'docid', { ws: false });
    editor.onLoaded(onLoaded);
    editor.onSaved(onSaved);
    editor.onChange = onChange;
  });

  afterEach(() => {
    onLoadedImpl = undefined;
    onSavedImpl = undefined;
    onChangeImpl = undefined;
  });

  test('loads', async () => {
    let loaded = false;
    onLoadedImpl = (source: string) => {
      expect(source).toBe('local');
      loaded = true;
    };

    await waitForExpect(() => {
      expect(loaded).toBe(true);
    });
  });

  test('allows some changes that get saved', async () => {
    let saved = false;
    onSavedImpl = (source: string) => {
      console.log('SAVED');
      expect(source).toBe('local');
      saved = true;
    };
    const e = getDefined(editor);

    onChangeImpl = () => {
      console.log('CHANGED');
    };

    await timeout(1500);

    e.apply({
      type: 'insert_node',
      path: [0],
      node: { children: [{ text: '' }] },
    });

    e.apply({
      type: 'insert_text',
      path: [0, 0],
      offset: 0,
      text: 'A new string of text to be inserted.',
    });

    await waitForExpect(() => {
      expect(saved).toBe(true);
    });

    expect(e.children).toMatchObject([
      { children: [{ text: 'A new string of text to be inserted.' }] },
    ]);

    // await timeout(1500);

    e.destroy();
  });

  test('loads document as was saved', async () => {
    let loaded = false;
    const onLoaded2 = (source: string) => {
      expect(source).toBe('local');
      loaded = true;
    };
    console.log('-------');
    const editor2 = withDocSync(createEditor(), 'docid', { ws: false });
    editor2.onLoaded(onLoaded2);

    await waitForExpect(() => {
      expect(loaded).toBe(true);
    });

    expect(editor2.children).toMatchObject([
      { children: [{ text: 'A new string of text to be inserted.' }] },
    ]);
  });
});
