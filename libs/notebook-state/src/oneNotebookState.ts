/* eslint-disable no-underscore-dangle */
import {
  createDocSyncEditor,
  DocSyncEditor,
  OnLoadedCallback,
} from '@decipad/docsync';
import { createStore } from 'zustand';
import { captureException } from '@sentry/browser';
import { take } from 'rxjs';
import { Computer } from '@decipad/computer';
import { createTabbedEditor, EditorController } from '@decipad/editor-types';
import { isServerSideRendering } from '@decipad/support';
import { NotebookState, EnhancedPromise } from './state';
import { isNewNotebook } from './isNewNotebook';
import { BlockProcessor } from 'libs/editor-plugins/src/plugins/UpdateComputer/withUpdateComputerOverride';
import cloneDeep from 'lodash.clonedeep';

const LOAD_TIMEOUT_MS = 5000;
const HAS_NOT_SAVED_IN_A_WHILE_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes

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
    blockProcessor: undefined,
    syncClientState: 'idle',
    editor: undefined,
    loadedFromLocal: false,
    loadedFromRemote: false,
    timedOutLoadingFromRemote: false,
    hasLocalChanges: false,
    initialFocusDone: false,
    isNewNotebook: true,
    hasNotSavedRemotelyInAWhile: false,
    notebookLoadedPromise,
    resolveNotebookLoadedPromise: () => {
      return resolveNotebookLoadedPromise;
    },
  };
};

export const createNotebookStore = (onDestroy: () => void) =>
  createStore<NotebookState>((set, get) => ({
    ...initialState(),
    computer: new Computer(),
    initEditor: (notebookId, { docsync, plugins }, getSession) => {
      // verify that if we have a matching connected docsync instance
      const { editor: oldEditor, syncClientState, computer } = get();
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

      const controller = new EditorController(notebookId, [], plugins);

      const editor = createTabbedEditor({
        id: notebookId,
        // Type error, probably ok
        plugins: [], // computer, createTab.,
        disableCorePlugins: { history: true },
      });

      const { apply } = editor;
      editor.apply = (op) => {
        if (op.LOCAL) return;
        if (op.type !== 'set_selection' && op.path.length > 1) {
          editor.ParentChanges.next([op.path[0], [op]]);
        }
        apply(op);
      };

      if (!computer) {
        throw new Error('Where is my computer');
      }

      const blockProcessor = new BlockProcessor(editor, computer, 10);

      const newNotebook =
        docsync.initialState != null && isNewNotebook(docsync.initialState);

      const docSyncEditor = createDocSyncEditor(
        notebookId,
        {
          ...docsync,
          editor,
          onError: captureException,
        },
        getSession
      );

      docSyncEditor.SubEditorChanges.subscribe(([tab, ops]) => {
        for (const op of ops) {
          const myOp = cloneDeep(op);

          if (myOp.path) {
            myOp.path = [tab, ...myOp.path];
          }

          if (myOp.newPath) {
            myOp.newPath = [tab, ...myOp.newPath];
          }

          blockProcessor.EditorOverride(myOp);
        }

        blockProcessor.MaybeCompute();
      });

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

        blockProcessor.SetAllBlocksDirty();
        blockProcessor.MaybeCompute();
      };

      docSyncEditor.onLoaded(onDocSyncEditorLoaded);
      docSyncEditor
        .hasLocalChanges()
        .pipe(take(1))
        .subscribe(() => {
          set({ hasLocalChanges: true });
        });

      // ------------ Not saved remotely timeout
      // Populates the `hasNotSavedRemotelyInAWhile` flag if enough time has passed
      // since the last time the notebook was saved remotely.

      if (!docSyncEditor.isReadOnly) {
        const notSavedTimeoutReached = () => {
          if (!docSyncEditor.isSavedRemotely().value) {
            set({ hasNotSavedRemotelyInAWhile: true });
          }
          scheduleNotSavedTimeout();
        };
        let notSavedTimeout: ReturnType<typeof setTimeout> | undefined;
        const scheduleNotSavedTimeout = () => {
          clearTimeout(notSavedTimeout);
          notSavedTimeout = setTimeout(
            notSavedTimeoutReached,
            HAS_NOT_SAVED_IN_A_WHILE_TIMEOUT_MS
          );
        };
        scheduleNotSavedTimeout();
        docSyncEditor.onSaved((source) => {
          if (source === 'remote') {
            if (get().hasNotSavedRemotelyInAWhile) {
              set({ hasNotSavedRemotelyInAWhile: false });
            }
            scheduleNotSavedTimeout();
          }
        });
      }

      set({
        editor: docSyncEditor,
        notebookHref: isServerSideRendering() ? '' : window.location.pathname,
        syncClientState: 'created',
        loadedFromLocal: false,
        loadedFromRemote: false,
        timedOutLoadingFromRemote: false,
        hasLocalChanges: false,
        destroyed: false,
        isNewNotebook: newNotebook,
        blockProcessor,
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
        set({ ...initialState(), destroyed: true });
        onDestroy();
      }
    },
  }));
