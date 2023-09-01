import { Computer } from '@decipad/computer';
import { DocSyncEditor } from '@decipad/docsync';
import { EditorSidebar } from '@decipad/editor-components';
import { MyEditor } from '@decipad/editor-types';
import {
  useFinishOnboarding,
  useGetNotebookMetaQuery,
  useRenameNotebookMutation,
} from '@decipad/graphql-client';
import {
  ComputerContextProvider,
  DeciEditorContextProvider,
  EditorChangeContextProvider,
  EditorStylesContext,
  EditorStylesContextValue,
  useCurrentWorkspaceStore,
  useNotebookMetaData,
} from '@decipad/react-contexts';
import { notebooks, useRouteParams } from '@decipad/routing';
import { isServerSideRendering } from '@decipad/support';
import {
  EditorPlaceholder,
  NotebookPage,
  GlobalThemeStyles,
  TopbarPlaceholder,
  NotebookTopbar,
  EditorIcon,
} from '@decipad/ui';
import {
  FC,
  Suspense,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Subject } from 'rxjs';
import { ErrorPage, Frame, RequireSession } from '../../meta';
import Topbar from './Topbar';
import { useAnimateMutations } from './hooks/useAnimateMutations';
import { useNotebookStateAndActions } from './hooks/useNotebookStateAndActions';
import { lazyLoad } from '@decipad/react-utils';
import { isFlagEnabled } from '@decipad/feature-flags';
import { ExternalDataSourcesProvider } from './providers';
import { clearNotebook, isNewNotebook as _isNewNotebook } from '../../utils';
import { noop } from '@decipad/utils';
import { useEditorUndoState } from './hooks';
import { useNotebookAccessActions, useNotebookMetaActions } from '../../hooks';
import { useExternalEditorChange } from '@decipad/editor-hooks';

export const loadEditor = () =>
  import(/* webpackChunkName: "notebook-editor" */ './Editor');
const Editor = lazyLoad(loadEditor);

const Notebook: FC = () => {
  const [editor, setEditor] = useState<MyEditor | undefined>();
  const [docsync, setDocsync] = useState<DocSyncEditor | undefined>();

  const { setCurrentWorkspaceInfo } = useCurrentWorkspaceStore();

  const {
    notebook: { id: notebookId },
    secret,
    embed: _embed,
  } = useRouteParams(notebooks({}).notebook);

  const embed = isFlagEnabled('EMBED') && _embed;

  const {
    error,
    notebook,
    initialState,
    connectionParams,
    hasLocalChanges,
    isReadOnly,
    isPublishing,
    iconColor,
    isNew,
    notebookStatus,
    createdAt,
    externalData,
    removeLocalChanges,
    publishNotebook,
    unpublishNotebook,
    inviteEditorByEmail,
    removeEditorById,
    changeEditorAccess,
    getAttachmentForm,
    onAttached,
  } = useNotebookStateAndActions({
    notebookId,
    editor,
    docsync,
  });

  const [, renameNotebook] = useRenameNotebookMutation();

  const workspace = notebook?.workspace;
  const workspaceId = workspace?.id;

  useEffect(() => {
    setCurrentWorkspaceInfo({
      id: workspace?.id,
      isPremium: !!workspace?.isPremium,
      quotaLimit: workspace?.workspaceExecutedQuery?.quotaLimit,
      queryCount: workspace?.workspaceExecutedQuery?.queryCount,
    });
  }, [workspace, setCurrentWorkspaceInfo]);

  useAnimateMutations();
  useFinishOnboarding();

  const onNotebookTitleChange = useCallback(
    (newName: string) => {
      if (!isServerSideRendering()) {
        const nameTrimmed = newName.trim();
        renameNotebook({
          id: notebookId,
          name: nameTrimmed,
        });
        window.history.replaceState(
          {},
          nameTrimmed,
          notebooks({}).notebook({
            notebook: { id: notebookId, name: nameTrimmed },
          }).$
        );
      }
    },
    [notebookId, renameNotebook]
  );

  const styles = useMemo<EditorStylesContextValue>(
    () => ({ color: iconColor }),
    [iconColor]
  );

  const [computer, setComputer] = useState<Computer>(new Computer());

  if (error) {
    if (/no such/i.test(error?.message))
      return <ErrorPage Heading="h1" wellKnown="404" />;
    if (/forbidden/i.test(error?.message)) {
      return (
        <RequireSession>
          <ErrorPage Heading="h1" wellKnown="403" />
        </RequireSession>
      );
    }
    throw error;
  }

  return (
    <ExternalDataSourcesProvider externalData={externalData}>
      <DeciEditorContextProvider value={docsync}>
        <ComputerContextProvider computer={computer}>
          <EditorStylesContext.Provider value={styles}>
            <GlobalThemeStyles color={iconColor} />
            <NotebookPage
              isEmbed={!!embed}
              notebook={
                <Frame
                  Heading="h1"
                  title={null}
                  suspenseFallback={<EditorPlaceholder />}
                >
                  <Editor
                    notebookMetaLoaded={notebook != null}
                    notebookTitle={notebook?.name ?? ''}
                    onNotebookTitleChange={onNotebookTitleChange}
                    notebookId={notebookId}
                    workspaceId={workspaceId}
                    readOnly={isReadOnly}
                    secret={secret}
                    connectionParams={connectionParams}
                    initialState={initialState}
                    onEditor={setEditor}
                    onDocsync={setDocsync}
                    onComputer={setComputer}
                    getAttachmentForm={getAttachmentForm}
                    onAttached={onAttached}
                  />
                </Frame>
              }
              sidebar={!isReadOnly && !embed && <EditorSidebar />}
              topbar={
                <Topbar
                  notebook={notebook}
                  hasLocalChanges={hasLocalChanges}
                  isNewNotebook={isNew}
                  editor={editor}
                  isPublishing={isPublishing}
                  removeLocalChanges={removeLocalChanges}
                  publishNotebook={publishNotebook}
                  unpublishNotebook={unpublishNotebook}
                  inviteEditorByEmail={inviteEditorByEmail}
                  removeEditorById={removeEditorById}
                  changeEditorAccess={changeEditorAccess}
                  status={notebookStatus}
                  isReadOnly={isReadOnly}
                  creationDate={createdAt}
                />
              }
            />
          </EditorStylesContext.Provider>
        </ComputerContextProvider>
      </DeciEditorContextProvider>
    </ExternalDataSourcesProvider>
  );
};

const ChangesNotebook: FC = () => {
  const [changeSubject] = useState(() => new Subject<undefined>());
  return (
    <EditorChangeContextProvider changeSubject={changeSubject}>
      <NewNotebook />
    </EditorChangeContextProvider>
  );
};

export default ChangesNotebook;

/**
 * Entire Application Wrapper.
 *
 * It does no requesting or suspending itself (And should remain this way).
 * And instead renders the suspense barriers, and components that will suspend themselves.
 *
 * This is the only component that should contain suspend barriers.
 */
export const NewNotebook: FC = () => {
  const {
    notebook: { id: notebookId },
    embed: _embed,
  } = useRouteParams(notebooks({}).notebook);
  const isEmbed = Boolean(isFlagEnabled('EMBED') && _embed);

  const [docsync, setDocsync] = useState<DocSyncEditor | undefined>();
  const [editor, setEditor] = useState<MyEditor | undefined>();
  const [computer, setComputer] = useState<Computer>(new Computer());

  return (
    <DeciEditorContextProvider value={docsync}>
      <DocsyncEditorProvider.Provider value={docsync}>
        <EditorProvider.Provider value={editor}>
          <ComputerContextProvider computer={computer}>
            <NotebookPage
              notebook={
                <Suspense fallback={<EditorPlaceholder />}>
                  <NewEditor
                    notebookId={notebookId}
                    setDocsync={setDocsync}
                    setEditor={setEditor}
                    setComputer={setComputer}
                  />
                </Suspense>
              }
              topbar={
                <Suspense fallback={<TopbarPlaceholder />}>
                  <NewTopbar notebookId={notebookId} />
                </Suspense>
              }
              sidebar={<NewSidebar />}
              isEmbed={isEmbed}
            />
          </ComputerContextProvider>
        </EditorProvider.Provider>
      </DocsyncEditorProvider.Provider>
    </DeciEditorContextProvider>
  );
};

/**
 * Entire Editor Wrapper.
 *
 * Responsible for loading all backend data it needs.
 */
const NewEditor: FC<{
  notebookId: string;
  setDocsync: (docsync: DocSyncEditor) => void;
  setEditor: (editor: MyEditor) => void;
  setComputer: (computer: Computer) => void;
}> = ({ notebookId, setDocsync, setEditor, setComputer }) => {
  const editor = useContext(EditorProvider);
  const docsync = useContext(DocsyncEditorProvider);

  const actions = useNotebookStateAndActions({
    notebookId,
    editor,
    docsync,
  });

  // TODO: Refactor out of here.
  const [, renameNotebook] = useRenameNotebookMutation();
  const onNotebookTitleChange = useCallback(
    (newName: string) => {
      if (!isServerSideRendering()) {
        const nameTrimmed = newName.trim();
        renameNotebook({
          id: notebookId,
          name: nameTrimmed,
        });
        window.history.replaceState(
          {},
          nameTrimmed,
          notebooks({}).notebook({
            notebook: { id: notebookId, name: nameTrimmed },
          }).$
        );
      }
    },
    [notebookId, renameNotebook]
  );

  return (
    <>
      <GlobalThemeStyles color={actions.iconColor} />
      <EditorIcon
        icon={actions.icon ?? 'Deci'}
        color={actions.iconColor}
        onChangeIcon={actions.updateIcon}
        onChangeColor={actions.updateIconColor}
      />
      <Editor
        secret={undefined}
        notebookId={notebookId}
        onNotebookTitleChange={onNotebookTitleChange}
        onEditor={setEditor}
        onDocsync={setDocsync}
        onComputer={setComputer}
        notebookMetaLoaded={actions.notebook != null}
        notebookTitle={actions.notebook?.name ?? ''}
        workspaceId={actions.notebook?.workspace?.id ?? ''}
        readOnly={actions.isReadOnly}
        connectionParams={actions.connectionParams}
        initialState={actions.initialState}
        getAttachmentForm={actions.getAttachmentForm}
        onAttached={actions.onAttached}
      />
    </>
  );
};

const DEBOUNCE_HAS_UNPUBLISHED_CHANGES_TIME_MS = 1_000;
const SNAPSHOT_NAME = 'Published 1';

/**
 * Entire Topbar Wrapper.
 *
 * Responsible for loading topbar dependencies, and all its elements.
 */
const NewTopbar: FC<{ notebookId: string }> = ({ notebookId }) => {
  const editor = useContext(EditorProvider);
  const docsync = useContext(DocsyncEditorProvider);

  const actions = useNotebookMetaActions();
  const accessActions = useNotebookAccessActions();

  const sidebarData = useNotebookMetaData((state) => ({
    sidebarOpen: state.sidebarOpen,
    toggleSidebar: state.toggleSidebar,
    hasPublished: state.hasPublished,
  }));

  const [canUndo, canRedo] = useEditorUndoState(editor);

  const [meta] = useGetNotebookMetaQuery({
    variables: { id: notebookId },
  });

  // REFACTOR
  // Disable sidebar in readmode.
  useEffect(() => {
    switch (meta.data?.getPadById?.myPermissionType) {
      case 'READ':
      case undefined: {
        if (sidebarData.sidebarOpen) {
          sidebarData.toggleSidebar();
        }
      }
    }
  }, [meta.data?.getPadById?.myPermissionType, sidebarData]);

  const { embed: _embed } = useRouteParams(notebooks({}).notebook);
  const isEmbed = Boolean(isFlagEnabled('EMBED') && _embed);

  const isPublic = meta.data?.getPadById?.isPublic;
  const snapshot = meta.data?.getPadById?.snapshots.find(
    (s) => s.snapshotName === SNAPSHOT_NAME
  );

  const [snapshotVersion, setSnapshotVersion] = useState(snapshot?.version);

  useEffect(() => {
    const sub = sidebarData.hasPublished.subscribe(() => {
      setSnapshotVersion(docsync?.getVersionChecksum());
    });
    return () => {
      sub.unsubscribe();
    };
  }, [docsync, sidebarData.hasPublished]);

  const hasUnpublishedChanges = useExternalEditorChange(
    editor,
    useCallback(() => {
      return isPublic && !(snapshotVersion && docsync?.equals(snapshotVersion));
    }, [docsync, isPublic, snapshotVersion]),
    {
      debounceTimeMs: DEBOUNCE_HAS_UNPUBLISHED_CHANGES_TIME_MS,
    }
  );

  const isNewNotebook = useMemo(
    () =>
      Boolean(
        meta.data?.getPadById?.initialState != null &&
          _isNewNotebook(meta.data.getPadById.initialState || '')
      ),
    [meta.data?.getPadById?.initialState]
  );

  return (
    <NotebookTopbar
      hasUnpublishedChanges={Boolean(hasUnpublishedChanges)}
      notebookMeta={meta.data?.getPadById}
      userWorkspaces={meta.data?.workspaces ?? []}
      notebookMetaActions={actions}
      notebookAccessActions={accessActions}
      isNewNotebook={isNewNotebook}
      canUndo={canUndo}
      canRedo={canRedo}
      isEmbed={isEmbed}
      onRedo={() => editor?.undoManager?.redo() || noop}
      onUndo={() => editor?.undoManager?.undo() || noop}
      onClearAll={() => editor && clearNotebook(editor)}
      sidebarOpen={sidebarData.sidebarOpen}
      toggleSidebar={sidebarData.toggleSidebar}
    />
  );
};

const NewSidebar: FC = () => {
  const [isSidebarOpen] = useNotebookMetaData((state) => [state.sidebarOpen]);

  if (isSidebarOpen) {
    return <EditorSidebar />;
  }

  return null;
};

const EditorProvider = createContext<MyEditor | undefined>(undefined);
const DocsyncEditorProvider = createContext<DocSyncEditor | undefined>(
  undefined
);
