import { NotebookTopbar } from '@decipad/ui';
import { FC } from 'react';
import { BehaviorSubject } from 'rxjs';
import {
  useGetNotebookTopbarQuery,
  useGetWorkspacesIDsQuery,
  useSetNotebookPublicMutation,
} from '../../graphql';
import { ErrorPage } from '../../meta';

type TopbarProps = {
  readonly notebookId: string;
  readonly hasLocalChanges: BehaviorSubject<boolean> | undefined;
  readonly duplicateNotebook?: () => void;
  readonly removeLocalChanges?: () => void;
};

const Topbar: FC<TopbarProps> = ({
  notebookId,
  hasLocalChanges,
  duplicateNotebook,
  removeLocalChanges,
}) => {
  const [result] = useGetNotebookTopbarQuery({
    variables: {
      id: notebookId,
    },
  });
  const [workspacesResult] = useGetWorkspacesIDsQuery();
  const [, setNotebookPublic] = useSetNotebookPublicMutation();
  const { data, error } = result;
  const { data: workspacesData, error: workspacesError } = workspacesResult;
  const handleToggleMakePublic = () => {
    setNotebookPublic({
      id: notebookId,
      isPublic: !notebook.isPublic,
    });
  };

  if (error) {
    if (/no such/i.test(error?.message))
      return <ErrorPage Heading="h1" wellKnown="404" />;
    throw error;
  }
  if (!data || !data.getPadById) {
    throw new Error('Missing notebook');
  }

  if (workspacesError) {
    throw workspacesError;
  }
  if (!workspacesData) {
    throw new Error('Missing workspaces');
  }

  const notebook = data.getPadById;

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
      onRevertChanges={removeLocalChanges}
      hasLocalChanges={hasLocalChanges}
      onDuplicateNotebook={duplicateNotebook}
    />
  );
};

export default Topbar;
