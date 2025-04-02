import { captureException } from '@sentry/react';
import { setErrorReporter } from '@decipad/remote-computer';
import { createNotebookStore } from './oneNotebookState';
import { createIntegrationStore } from './integration';
import { assert } from '@decipad/utils';

const NOTEBOOK_DESTROY_DELAY_MS = 5000;

// set the computer's error reporter
setErrorReporter((err) => {
  console.error('Error caught on computer:', err);
  captureException(err);
});

export type NotebookStoreWithSubscribers = ReturnType<
  typeof createNotebookStore
>;

export type NotebookIntegrationStore = ReturnType<
  typeof createIntegrationStore
>;

type NotebookStores = {
  state: NotebookStoreWithSubscribers;
  integrations: NotebookIntegrationStore;
};

const notebooks = new Map<string, NotebookStores>();

const initNotebookStores = (notebookId: string): void => {
  let notebookStore: NotebookStoreWithSubscribers | undefined;

  const onDestroy = () => {
    setTimeout(() => {
      if (!notebookStore?.getState().destroyed) return;

      // eslint-disable-next-line no-console
      console.log(`notebook ${notebookId} state destroyed`);

      notebookStore?.getState().computer?.terminate();
      notebooks.delete(notebookId);
    }, NOTEBOOK_DESTROY_DELAY_MS);
  };

  notebookStore = createNotebookStore(notebookId, onDestroy);
  const integrationStore = createIntegrationStore();

  notebooks.set(notebookId, {
    state: notebookStore,
    integrations: integrationStore,
  });
};

const getDefinedStores = (notebookId: string): NotebookStores => {
  const store = notebooks.get(notebookId);
  if (store != null) {
    return store;
  }

  initNotebookStores(notebookId);

  const definedStored = notebooks.get(notebookId);
  assert(definedStored != null, 'We have initiated them on the line above.');

  return definedStored;
};

export const getNotebookStore = (
  notebookId: string
): NotebookStoreWithSubscribers => {
  return getDefinedStores(notebookId).state;
};

export const getNotebookIntegrationStore = (
  notebookId: string
): NotebookIntegrationStore => {
  return getDefinedStores(notebookId).integrations;
};
