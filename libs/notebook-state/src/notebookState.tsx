import { captureException } from '@sentry/browser';
import { setErrorReporter } from '@decipad/remote-computer';
import { useStore } from 'zustand';
import type { StoreApi } from 'zustand';
import type { NotebookState } from './state';
import { createNotebookStore } from './oneNotebookState';
import { useIsEditorReadOnly } from '@decipad/react-contexts';

const NOTEBOOK_DESTROY_DELAY_MS = 5_000;

// set the computer's error reporter
setErrorReporter((err) => {
  console.error('Error caught on computer:', err);
  captureException(err);
});

const notebooks = new Map<string, StoreApi<NotebookState>>();

const getNotebookStore = (
  notebookId: string,
  isReadOnly: boolean
): StoreApi<NotebookState> => {
  let store = notebooks.get(notebookId);
  if (!store) {
    const onDestroy = () => {
      setTimeout(() => {
        if (store?.getState().destroyed) {
          // eslint-disable-next-line no-console
          console.log(`notebook ${notebookId} state destroyed`);
          store?.getState().computer?.terminate();
          notebooks.delete(notebookId);
        }
      }, NOTEBOOK_DESTROY_DELAY_MS);
    };
    store = createNotebookStore(notebookId, onDestroy, isReadOnly);
    notebooks.set(notebookId, store);
  }
  return store;
};

export const useNotebookState = (notebookId: string) => {
  return useStore(getNotebookStore(notebookId, useIsEditorReadOnly()));
};
