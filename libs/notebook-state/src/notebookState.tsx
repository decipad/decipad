import {
  createDocSyncEditor,
  DocSyncEditor,
  OnLoadedCallback,
} from '@decipad/docsync';
import { FC, ReactNode } from 'react';
import { create } from 'zustand';
import createContext from 'zustand/context';
import { captureException } from '@sentry/browser';
import { take } from 'rxjs';
import { Computer } from '@decipad/computer';
import { createTPlateEditor } from '@decipad/editor-types';
import type { EnhancedPromise, NotebookState } from './state';

interface NotebookStateProviderProps {
  children?: ReactNode;
}

const { Provider, useStore } = createContext();
const LOAD_TIMEOUT_MS = 5000;

const initialState = (): Omit<
  NotebookState,
  'initEditor' | 'destroy' | 'setInitialFocusDone' | 'computer'
> => {
  let resolveNotebookLoadedPromise: (e: DocSyncEditor) => void;
  const notebookLoadedPromise: EnhancedPromise<DocSyncEditor> =
    new Promise<DocSyncEditor>((r) => {
      resolveNotebookLoadedPromise = (e: DocSyncEditor) => {
        // setTimeout(() => {
        notebookLoadedPromise.resolved = e;
        r(e);
        // }, 0);
      };
    }) as unknown as EnhancedPromise<DocSyncEditor>;
  return {
    syncClientState: 'idle',
    editor: undefined,
    loadedFromLocal: false,
    loadedFromRemote: false,
    timedOutLoadingFromRemote: false,
    hasLocalChanges: false,
    initialFocusDone: false,
    notebookLoadedPromise,
    resolveNotebookLoadedPromise: () => {
      return resolveNotebookLoadedPromise;
    },
  };
};

const createStore = () =>
  create<NotebookState>((set, get) => ({
    ...initialState(),
    computer: new Computer(),
    initEditor: (notebookId, { plugins, docsync }, getSession) => {
      if (docsync.initialState == null) {
        // do not accept initializations without initial state
        return;
      }

      // verify that if we have a matching connected docsync instance
      const { editor: oldEditor, syncClientState } = get();
      if (oldEditor) {
        if (
          syncClientState === 'created' &&
          oldEditor.id === notebookId &&
          oldEditor.isReadOnly === docsync.readOnly &&
          !oldEditor.destroyed
        ) {
          // the one we have is just fine
          return;
        }
        try {
          oldEditor.disconnect();
          oldEditor.destroy();
        } catch (err) {
          console.error('error destroying old docsync instance', err);
        }
      }

      const editor = createTPlateEditor({
        id: notebookId,
        plugins,
        disableCorePlugins: { history: true },
      });

      const docSyncEditor = createDocSyncEditor(
        notebookId,
        {
          ...docsync,
          editor,
          onError: captureException,
        },
        getSession
      );

      const loadTimeout = setTimeout(() => {
        set({ timedOutLoadingFromRemote: true });
        const { resolveNotebookLoadedPromise } = get();
        resolveNotebookLoadedPromise()(docSyncEditor);
      }, LOAD_TIMEOUT_MS);

      const onDocSyncEditorLoaded: OnLoadedCallback = (source) => {
        if (source === 'local') {
          set({ loadedFromLocal: true });
        } else if (source === 'remote') {
          clearTimeout(loadTimeout);
          set({ loadedFromRemote: true });
          docSyncEditor.offLoaded(onDocSyncEditorLoaded);
          const { resolveNotebookLoadedPromise } = get();
          resolveNotebookLoadedPromise()(docSyncEditor);
        }
      };

      docSyncEditor.onLoaded(onDocSyncEditorLoaded);
      docSyncEditor
        .hasLocalChanges()
        .pipe(take(1))
        .subscribe(() => {
          set({ hasLocalChanges: true });
        });
      set({
        editor: docSyncEditor,
        notebookHref: window.location.pathname,
        syncClientState: 'created',
        loadedFromLocal: false,
        loadedFromRemote: false,
        timedOutLoadingFromRemote: false,
        hasLocalChanges: false,
      });
    },
    setInitialFocusDone: () => {
      set({ initialFocusDone: true });
    },
    destroy: () => {
      const { syncClientState, editor } = get();
      if (syncClientState === 'created') {
        editor?.disconnect();
        editor?.destroy();
        set(initialState());
      }
    },
  }));

export const NotebookStateProvider: FC<NotebookStateProviderProps> = ({
  children,
}) => <Provider createStore={createStore}>{children}</Provider>;

export const useNotebookState = (): NotebookState => {
  return useStore() as NotebookState;
};
