import type { FC } from 'react';
import { Suspense, useCallback, useEffect, useMemo } from 'react';
import { useSession } from 'next-auth/react';
import { lastValueFrom } from 'rxjs';
import {
  ComputerContextProvider,
  useEditorUserInteractionsContext,
} from '@decipad/react-contexts';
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
import { ELEMENT_IMAGE } from '@udecode/plate-media';
import type { ImageElement, TabElement } from '@decipad/editor-types';
import { useDeleteAttachment } from '@decipad/editor-utils';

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
  onComputer,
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

  const { onDeleteAttachment, onUndeleteAttachment } = useDeleteAttachment();

  useEffect(() => {
    if (!editor) {
      return;
    }
    editor.events.subscribe((v) => {
      if (v.type !== 'any-change' || v.op == null) {
        return;
      }

      if (
        (v.op.type !== 'remove_node' && v.op.type !== 'insert_node') ||
        v.op.node.type !== ELEMENT_IMAGE
      ) {
        return;
      }

      const imageElement = v.op.node as ImageElement;

      if (v.op.type === 'insert_node') {
        //
        // Just always fire this event, just in case.
        // Most of the time it's a user adding an image.
        // But backend doesn't really care.
        //

        onUndeleteAttachment(imageElement.url);
        return;
      }

      //
      // Let's see if any other image in the editor uses it
      //

      const tabs = editor.children.slice(1) as Array<TabElement>;
      let anotherImageExists = false;

      for (const tab of tabs) {
        if (tab.type !== 'tab') {
          // sanity check
          continue;
        }

        if (
          tab.children.some(
            (c) =>
              c.type === ELEMENT_IMAGE &&
              c.url === imageElement.url &&
              c.id !== imageElement.id
          )
        ) {
          anotherImageExists = true;
          break;
        }
      }

      if (anotherImageExists) {
        return;
      }

      onDeleteAttachment(imageElement.url);
    });
  }, [editor, onDeleteAttachment, onUndeleteAttachment]);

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
    if (computer) {
      onComputer(computer);
    }
  }, [computer, onComputer]);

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
      <ComputerContextProvider computer={computer}>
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
      </ComputerContextProvider>
    );
  }
  return null;
};
