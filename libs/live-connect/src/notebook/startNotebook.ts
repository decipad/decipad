import { createEditor } from 'slate';
import { dequal } from 'dequal';
import { map, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { debounce } from 'lodash';
import { createDocSyncEditor } from '@decipad/docsync';
import { MyEditor } from '@decipad/editor-types';
import { getDefined } from '@decipad/utils';
import { editorToProgram } from '@decipad/editor-language-elements';
import { Computer, IdentifiedResult } from '@decipad/computer';
import type { Observe, Subscription } from '../types';
import { liveConnections } from './liveConnections';

const debounceGetValueMs = 500;

type GetURLComponentsResult = {
  docId: string;
  blockId: string;
};

const getURLComponents = (source: string): GetURLComponentsResult => {
  const url = new URL(source);
  const docIdMatch = getDefined(
    url.pathname.match(/^\/n\/(.*)/),
    `Could not find notebook id from URL${url}`
  );
  const blockId = url.hash.slice(1);
  let docId = decodeURIComponent(
    getDefined(docIdMatch[1], `no doc id on URL ${url}`)
  );
  if (docId.indexOf(':') >= 0) {
    docId = docId.slice(docId.indexOf(':') + 1);
  }

  return { docId, blockId };
};

export const startNotebook = async (
  subscription: Subscription,
  observeExternal: Observe
): Promise<void> => {
  const { docId, blockId } = getURLComponents(subscription.params.url);
  const syncEditor = createDocSyncEditor(createEditor() as MyEditor, docId, {
    readOnly: true,
  });

  const computer = new Computer();
  const { unsubscribe } = computer.results
    .pipe(
      map((result) => result.blockResults[blockId]),
      debounceTime(250),
      distinctUntilChanged(dequal)
    )
    .subscribe((result: IdentifiedResult) => {
      if (result && result.results.length > 0) {
        subscription.notify(result.results[0]);
      }
    });

  const {
    update: updateLiveConnections,
    destroy: destroyLiveConnections,
    getExternalData,
  } = liveConnections(observeExternal);

  let closed = false;
  // eslint-disable-next-line no-param-reassign
  subscription.subscription = {
    get closed() {
      return closed;
    },
    unsubscribe: () => {
      closed = true;
      unsubscribe();
      destroyLiveConnections();
      syncEditor.disconnect();
      syncEditor.destroy();
    },
  };

  const getValue = debounce(async () => {
    const program = await editorToProgram(syncEditor);
    const externalData = getExternalData();
    computer.pushCompute({ ...program, externalData });
  }, debounceGetValueMs);

  syncEditor.onLoaded(getValue);
  const { onChange } = syncEditor;
  syncEditor.onChange = () => {
    (async () => {
      await updateLiveConnections(syncEditor.children);
      getValue();
    })();

    onChange();
  };
};
