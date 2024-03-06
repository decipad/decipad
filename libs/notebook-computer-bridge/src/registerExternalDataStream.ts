import { AnyElement, MinimalRootEditor, MyEditor } from '@decipad/editor-types';
import { globalPluginStore } from '@decipad/editor-utils';
import { RemoteComputer } from '@decipad/remote-computer';
import { ExternalDataUpdatesObservable, GetExternalDataFn } from './types';
import { Subscription } from 'rxjs';
import { TEditor, findNode } from '@udecode/plate-common';

interface DataStream {
  observable: ExternalDataUpdatesObservable;
  subscription: Subscription;
}
type Store = WeakMap<AnyElement, DataStream>;

const createStore = (): Store => new WeakMap();

export const registerExternalDataStream = (
  editor: MinimalRootEditor | MyEditor,
  computer: RemoteComputer,
  element: AnyElement,
  getExternalDataFn: GetExternalDataFn
): void => {
  const store = globalPluginStore(editor, 'EXTERNAL_DATA_STREAMS', createStore);
  const stream = store.get(element);
  if (stream != null) {
    return;
  }
  const data$ = getExternalDataFn(editor, computer, element);
  const subscription = data$.subscribe((updates) => {
    computer.pushExternalDataUpdate(element.id, updates);
  });
  store.set(element, {
    observable: data$,
    subscription,
  });

  const { onChange } = editor;
  let removed = false;
  // eslint-disable-next-line no-param-reassign
  editor.onChange = () => {
    try {
      if (!removed) {
        const node = findNode(editor as TEditor, { match: { id: element.id } });
        // node has been removed
        if (node == null) {
          removed = true;
          // eslint-disable-next-line no-param-reassign
          editor.onChange = onChange;
          computer.pushExternalDataDelete(element.id);
          subscription.unsubscribe();
          store.delete(element);
        }
      }
    } finally {
      onChange();
    }
  };
};
