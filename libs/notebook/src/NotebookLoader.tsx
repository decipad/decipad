import type { FC } from 'react';
import { Suspense, useCallback, useEffect, useMemo } from 'react';
import { useSession } from 'next-auth/react';
import { lastValueFrom } from 'rxjs';
import { useEditorUserInteractionsContext } from '@decipad/react-contexts';
import { useEditorPlugins } from '@decipad/editor-config';
import { useNotebookState } from '@decipad/notebook-state';
import { isServerSideRendering } from '@decipad/support';
import { EditorPlaceholder } from '@decipad/ui';
import { useNotebookWarning } from './useNotebookWarning';
import type { NotebookProps } from './types';
import { useLocalBackupNotice } from './useLocalBackupNotice';
import { TabEditorComponent } from '@decipad/editor';
import { useRouteParams } from 'typesafe-routes/react-router';
import { notebooks } from '@decipad/routing';
import { OutsideTabHiddenLanguageElements } from './OutsideTabHiddenLanguageElements';
import { useEditorEvents } from './useEditorEvents';

// eslint-disable-next-line import/no-relative-packages
import { computeBackendSingleton } from '@decipad/compute-backend-js';
import { Result } from '@decipad/language-interfaces';
import { N } from '@decipad/number';
import { pushResultToComputer } from '@decipad/live-connect';

type NotebookLoaderProps = Omit<
  NotebookProps,
  'getAttachmentForm' | 'onAttached'
>;

export const NotebookLoader: FC<NotebookLoaderProps> = ({
  notebookId,
  workspaceId,
  notebookMetaLoaded,
  readOnly,
  secret,
  connectionParams,
  initialState,
  onDocsync,
  onNotebookTitleChange,
}) => {
  const { data: session } = useSession();

  const {
    notebookLoadedPromise,
    initEditor,
    editor,
    computer,
    loadedFromRemote,
    timedOutLoadingFromRemote,
    destroy,
    hasNotSavedRemotelyInAWhile,
  } = useNotebookState(notebookId);

  const loaded = loadedFromRemote || timedOutLoadingFromRemote;
  const interactions = useEditorUserInteractionsContext();

  const plugins = useEditorPlugins({
    computer,
    readOnly,
    interactions,
  });

  window.wasmTest = (name: string, values: Array<number>) => {
    if (computer == null) {
      console.log('no computer');
      return;
    }

    const f64Values = new Float64Array(values);
    computeBackendSingleton.computeBackend.insert_number_column(
      name,
      f64Values
    );

    const wasmValues: Result.ResultGenerator = async function* getWasmValues(
      start = 0,
      end = Infinity
    ) {
      const values = computeBackendSingleton.computeBackend.get_slice(
        name,
        BigInt(start),
        BigInt(end === Infinity ? -1 : end)
      );

      if (values == null) {
        throw new Error('Could not get any values with this name');
      }

      for (const value of values) {
        yield N(value);
      }
    };

    wasmValues.WASM_ID = name;
    wasmValues.WASM_REALM_ID = 'compute-backend';

    // const col = Value.LeanColumn.fromGeneratorAndType(getWasmValues, {
    //   kind: 'column',
    //   indexedBy: null,
    //   cellType: { kind: 'number' },
    // });
    // const result: Result.ResultColumn = getWasmValues;
    //
    // computer.pushComputeDelta({
    //   external: { upsert: [] }, // external data itself.
    //   extra: { upsert: new Map() }, // assignment (Left = Name), (Right = ExternalRef[id])
    // });

    // Test1 = ref to external data.
    // average(Test1)
    //
    // if you want WASM

    // average(Test1)

    pushResultToComputer(computer, name, name, {
      type: {
        kind: 'column',
        indexedBy: null,
        cellType: { kind: 'number' },
      },
      value: wasmValues,
    });
  };

  useEditorEvents(editor);

  const init = useCallback(() => {
    if (notebookMetaLoaded && plugins) {
      initEditor(
        notebookId,
        {
          plugins,
          docsync: {
            readOnly,
            authSecret: secret,
            connectionParams,
            initialState,
            protocolVersion: 2,
          },
          onChangeTitle: onNotebookTitleChange,
        },
        () => session ?? undefined
      );
    }
  }, [
    connectionParams,
    initEditor,
    initialState,
    notebookId,
    notebookMetaLoaded,
    onNotebookTitleChange,
    plugins,
    readOnly,
    secret,
    session,
  ]);

  // notebook initialization: client-side rendering
  // We take `editor`, because if that dependency changes
  // we want to force `init` to run to get us an up to date editor.
  useEffect(init, [init, editor]);

  // notebook initialization: SSR
  if (isServerSideRendering()) {
    // we need this for SSR
    init();
  }

  useEffect(() => {
    return () => {
      const { pathname } = window.location;
      const match = pathname.match(/^\/n\/.*%3A(.*)/);
      if (!match || match[1] !== notebookId) {
        destroy(); // destroy the editor on unmount
      }
    };
  }, [destroy, notebookId]);

  // docSync

  useEffect(() => {
    if (editor) {
      onDocsync(editor);
    }
  }, [editor, onDocsync]);

  useNotebookWarning({ notebookId });

  useLocalBackupNotice(editor, hasNotSavedRemotelyInAWhile);

  const readOrSuspendEditor = useMemo(
    () => ({
      read: () => {
        if (notebookLoadedPromise.resolved) {
          return notebookLoadedPromise.resolved;
        }
        throw notebookLoadedPromise;
      },
    }),
    [notebookLoadedPromise]
  );

  if (
    isServerSideRendering() &&
    computer &&
    !computer?.results$.get().blockResults
  ) {
    throw lastValueFrom(computer.results);
  }

  const { tab: tabId } = useRouteParams(notebooks({}).notebook);

  if (editor) {
    return (
      <Suspense fallback={<EditorPlaceholder />}>
        <div
          data-editorloaded={loaded}
          data-hydrated={!isServerSideRendering() && loaded}
        >
          <TabEditorComponent
            notebookId={notebookId}
            workspaceId={workspaceId}
            loaded={loaded}
            controller={readOrSuspendEditor.read()}
            readOnly={readOnly}
          >
            <OutsideTabHiddenLanguageElements editor={editor} tabId={tabId} />
          </TabEditorComponent>
        </div>
      </Suspense>
    );
  }
  return null;
};
