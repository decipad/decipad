import { useRouteParams, workspaces } from '@decipad/routing';
import { Dashboard, NotebookListPlaceholder } from '@decipad/ui';
import { sortBy } from 'lodash';
import { signOut, useSession } from 'next-auth/client';
import { FC, lazy, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from 'urql';
import { ErrorPage, Frame } from '../../meta';
import { parseIconColorFromIdentifier } from '../../utils/parseIconColorFromIdentifier';
import {
  CreateNotebookMutation,
  DeleteNotebookMutation,
  DuplicateNotebookMutation,
  GetWorkspacesQuery,
  ImportNotebookMutation,
} from './queries';

const loadTopbar = () =>
  import(/* webpackChunkName: "workspace-topbar" */ './Topbar');
const Topbar = lazy(loadTopbar);
const loadSidebar = () => import(/* webpackChunkName: "sidebar" */ './Sidebar');
const Sidebar = lazy(loadSidebar);
const loadNotebookList = () =>
  import(/* webpackChunkName: "notebook-list" */ './NotebookList');
const NotebookList = lazy(loadNotebookList);

// prefetch
loadTopbar().then(loadNotebookList).then(loadSidebar);

const Workspace: FC = () => {
  const { workspaceId } = useRouteParams(workspaces({}).workspace);
  const navigate = useNavigate();
  const [session] = useSession();
  // TODO why any
  const [result] = useQuery({
    query: GetWorkspacesQuery,
  });

  const createNotebook = useMutation(CreateNotebookMutation)[1];
  const deleteNotebook = useMutation(DeleteNotebookMutation)[1];
  const duplicateNotebook = useMutation(DuplicateNotebookMutation)[1];
  const importNotebook = useMutation(ImportNotebookMutation)[1];

  const { data } = result;

  const currentWorkspace = useMemo(
    () => data?.workspaces.find((w) => w.id === workspaceId),
    [data?.workspaces, workspaceId]
  );
  if (!currentWorkspace) {
    return <ErrorPage Heading="h1" wellKnown="404" />;
  }

  const currentWorkspaceRoute = workspaces({}).workspace({
    workspaceId,
  });

  const notebooks = sortBy(
    currentWorkspace?.pads?.items,
    (item) => -Date.parse(item.createdAt)
  ).map((notebook) => {
    const { newIcon, newIconColor, ok } = parseIconColorFromIdentifier(
      notebook?.icon
    );

    const icon = ok && newIcon ? newIcon : 'Rocket';
    const iconColor = ok && newIconColor ? newIconColor : 'Catskill';
    return {
      ...notebook,
      icon,
      iconColor,
      exportHref: `/api/pads/${notebook.id}/export`,
      exportFileName: `notebook-${notebook.id}.json`,
    };
  });

  const allOtherWorkspaces = data?.workspaces.filter(
    (w) => w.id !== workspaceId
  );

  return (
    <Frame Heading="h1" title={currentWorkspace.name}>
      <Dashboard
        sidebar={
          <Frame Heading="h1" title={null}>
            <Sidebar
              Heading="h1"
              activeWorkspace={{
                ...currentWorkspace,
                numberOfMembers: 1, // TODO
              }}
              otherWorkspaces={
                allOtherWorkspaces?.map((workspace) => ({
                  ...workspace,
                  numberOfMembers: 1, // TODO
                })) ?? []
              }
              onCreateWorkspace={() =>
                navigate(currentWorkspaceRoute.createNew({}).$)
              }
            />
          </Frame>
        }
        topbar={
          <Frame Heading="h1" title={null}>
            <Topbar
              // TODO probably we expect session?.user to be defined and should have thrown otherwise?
              name={session?.user?.name || 'Me'}
              email={session?.user?.email || 'me@example.com'}
              numberOfNotebooks={currentWorkspace.pads.items.length}
              onCreateNotebook={() => createNotebook({ workspaceId, name: '' })}
              onLogout={signOut}
            />
          </Frame>
        }
        notebookList={
          <Frame
            Heading="h1"
            title={null}
            suspenseFallback={<NotebookListPlaceholder />}
          >
            <NotebookList
              Heading="h1"
              notebooks={notebooks}
              onCreateNotebook={() => createNotebook({ workspaceId, name: '' })}
              onDelete={(id) => deleteNotebook({ id })}
              onDuplicate={(id) => duplicateNotebook({ id })}
              onImport={(source) => importNotebook({ workspaceId, source })}
            />
          </Frame>
        }
      />
    </Frame>
  );
};
export default Workspace;
