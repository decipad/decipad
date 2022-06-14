import { DocSyncEditor } from '@decipad/docsync';
import { MyEditor } from '@decipad/editor-types';
import { NotebookTopbar } from '@decipad/ui';
import { FC } from 'react';
import {
  useGetNotebookTopbarQuery,
  useGetWorkspacesIDsQuery,
  useSetNotebookPublicMutation,
} from '../../graphql';
import { useDuplicateNotebook } from './hooks/useDuplicateNotebook';

type TopbarProps = {
  readonly notebookId: string;
  readonly docsync?: DocSyncEditor;
  readonly editor?: MyEditor;
};

const Topbar: FC<TopbarProps> = ({ notebookId, docsync, editor }) => {
  const [result] = useGetNotebookTopbarQuery({
    variables: {
      id: notebookId,
    },
  });
  const [workspacesResult] = useGetWorkspacesIDsQuery();
  const [, setNotebookPublic] = useSetNotebookPublicMutation();
  const { data, error } = result;
  const { data: workspacesData, error: workspacesError } = workspacesResult;

  if (
    !data ||
    !data.getPadById ||
    error ||
    !workspacesData ||
    workspacesError
  ) {
    throw new Error('could not fetch the notebook topbar details');
  }

  const notebook = data.getPadById;

  const handleToggleMakePublic = () => {
    setNotebookPublic({
      id: notebookId,
      isPublic: !notebook.isPublic,
    });
  };

  const handleRevertChanges = async () => {
    await docsync?.removeLocalChanges();
    window.location.reload();
  };

  const [duplicateNotebook] = useDuplicateNotebook({ id: notebookId, editor });

  return (
    <NotebookTopbar
      notebook={{
        id: notebookId,
        name: notebook.name,
      }}
      workspace={notebook.workspace}
      usersWithAccess={notebook.access.users}
      permission={notebook.myPermissionType}
      onToggleMakePublic={handleToggleMakePublic}
      isPublic={notebook.isPublic || undefined}
      onRevertChanges={handleRevertChanges}
      hasLocalChanges={docsync?.hasLocalChanges()}
      onDuplicateNotebook={duplicateNotebook}
    />
  );
};

export default Topbar;
