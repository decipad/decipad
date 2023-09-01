import { NotebookTopbar, TopbarPlaceholder } from '@decipad/ui';
import { noop } from '@decipad/utils';
import { isFlagEnabled } from '@decipad/feature-flags';
import { useGetWorkspacesQuery } from '@decipad/graphql-client';
import { MyEditor } from '@decipad/editor-types';
import {
  useNotebookMetaActions,
  useNotebookMetaData,
} from '@decipad/react-contexts';
import { notebooks } from '@decipad/routing';
import { PermissionType } from 'libs/ui/src/types';
import { useSession } from 'next-auth/react';
import { ComponentProps, FC } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRouteParams } from 'typesafe-routes/react-router';
import { Notebook } from './hooks/useNotebookStateAndActions';
import { useEditorUndoState } from './hooks/useEditorUndoState';
import { clearNotebook } from '../../utils';
import { Frame } from '../../meta';

type TopbarProps = Pick<
  ComponentProps<typeof NotebookTopbar>,
  | 'hasUnpublishedChanges'
  | 'hasLocalChanges'
  | 'isPublishing'
  | 'status'
  | 'isReadOnly'
  | 'creationDate'
  | 'usersFromTeam'
  | 'isNewNotebook'
  | 'snapshot'
> & {
  readonly notebook: Notebook;
  readonly removeLocalChanges?: () => void;
  readonly inviteEditorByEmail?: (
    email: string,
    permission: PermissionType
  ) => Promise<void>;
  readonly changeEditorAccess?: (
    userId: string,
    permission: PermissionType
  ) => Promise<void>;
  readonly removeEditorById?: (userId: string) => Promise<void>;
  readonly publishNotebook?: () => void;
  readonly unpublishNotebook?: () => void;
  readonly editor: MyEditor | undefined;
};

const Topbar: FC<TopbarProps> = ({
  notebook,
  hasLocalChanges,
  hasUnpublishedChanges,
  editor,
  isPublishing,
  isReadOnly,
  isNewNotebook,
  creationDate,
  usersFromTeam,
  removeLocalChanges,
  publishNotebook = noop,
  unpublishNotebook = noop,
  inviteEditorByEmail = () => Promise.resolve(),
  changeEditorAccess = () => Promise.resolve(),
  removeEditorById = () => Promise.resolve(),
  snapshot,
  status,
}) => {
  const { data: session } = useSession();

  const nav = useNavigate();

  const actions = useNotebookMetaActions();
  const sidebarData = useNotebookMetaData((state) => ({
    sidebarOpen: state.sidebarOpen,
    toggleSidebar: state.toggleSidebar,
  }));

  const [canUndo, canRedo] = useEditorUndoState(editor);
  const [workspaces] = useGetWorkspacesQuery();

  const { embed: _embed } = useRouteParams(notebooks({}).notebook);
  const embed = isFlagEnabled('EMBED') && _embed;

  if (!notebook) {
    return <TopbarPlaceholder />;
  }

  return (
    <Frame Heading="h1" title={null} suspenseFallback={<TopbarPlaceholder />}>
      <NotebookTopbar
        {...sidebarData}
        notebook={notebook}
        workspace={notebook.workspace}
        workspaces={workspaces.data?.workspaces ?? []}
        // TODO: ENG-1953 backend should provide this data
        workspaceAccess={
          workspaces.data?.workspaces.some(
            (userWorkspace) => userWorkspace.id === notebook.workspace?.id
          )
            ? 'ADMIN'
            : undefined
        }
        isNewNotebook={isNewNotebook}
        usersWithAccess={notebook.access.users || []}
        usersFromTeam={usersFromTeam}
        permission={notebook.myPermissionType}
        isPublished={notebook.isPublic || undefined}
        isPublishing={isPublishing}
        // TODO: ENG-1953 backend should provide this data
        isSharedNotebook={notebook?.access?.users?.some(
          (permission) =>
            session?.user &&
            session.user.id === permission.user?.id &&
            permission.permission !== 'ADMIN'
        )}
        onRevertChanges={removeLocalChanges}
        hasLocalChanges={hasLocalChanges}
        hasUnpublishedChanges={hasUnpublishedChanges}
        onPublish={publishNotebook}
        onUnpublish={unpublishNotebook}
        onInvite={inviteEditorByEmail}
        onRemove={removeEditorById}
        onChange={changeEditorAccess}
        status={status}
        onChangeStatus={actions.onChangeStatus}
        isReadOnly={isReadOnly}
        isArchived={Boolean(notebook.archived)}
        canRedo={canRedo}
        canUndo={canUndo}
        onRedo={() => editor?.undoManager?.redo() || noop}
        onUndo={() => editor?.undoManager?.undo() || noop}
        notebookId={notebook.id}
        onMoveWorkspace={actions.onMoveToWorkspace}
        onDuplicate={actions.onDuplicateNotebook}
        onExport={actions.onDownloadNotebook}
        onExportBackups={actions.onDownloadNotebookHistory}
        onUnarchive={actions.onUnarchiveNotebook}
        onDelete={actions.onDeleteNotebook}
        creationDate={creationDate}
        onClearAll={() => editor && clearNotebook(editor)}
        isEmbed={Boolean(embed)}
        snapshot={snapshot}
        onExitSnapshot={() => {
          nav(
            notebooks({}).notebook({
              notebook: {
                id: notebook.id,
                name: '',
              },
            }).$
          );
        }}
      />
    </Frame>
  );
};

export default Topbar;
