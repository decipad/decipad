import { FC, lazy, useMemo } from 'react';
import { Dashboard, NotebookListPlaceholder } from '@decipad/ui';
import { workspaces, useRouteParams } from '@decipad/routing';
import { useQuery } from 'urql';
import { sortBy } from 'lodash';
import { ErrorPage, Frame } from '../../meta';
import { parseIconColorFromIdentifier } from '../../utils/parseIconColorFromIdentifier';

const loadTopbar = () => import(/* webpackChunkName: "topbar" */ './Topbar');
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
  const [result] = useQuery({
    query: `
      query GetWorkspaces {
        workspaces {
          id
          name
          pads(page: { maxItems: 10000 }) {
            items {
              id
              name
              createdAt
            }
          }
        }
      }
    `,
  });

  const { data } = result;

  const currentWorkspace = useMemo(
    () => data?.workspaces.find((w: any) => w.id === workspaceId),
    [data?.workspaces, workspaceId]
  );
  if (!currentWorkspace) {
    return <ErrorPage Heading="h1" wellKnown="404" />;
  }

  const notebooks = useMemo(
    () =>
      sortBy(
        currentWorkspace.pads.items,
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
      }),
    [currentWorkspace]
  );

  const allOtherWorkspaces = useMemo(
    () => data?.workspaces.filter((w: any) => w.id !== workspaceId),
    [data?.workspaces, workspaceId]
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
                allOtherWorkspaces?.map((workspace: any) => ({
                  ...workspace,
                  href: workspaces({}).workspace({ workspaceId: workspace.id })
                    .$,
                  numberOfMembers: 1, // TODO
                })) ?? []
              }
              onCreateWorkspace={
                // TODO: create new workspace
                () => null
              }
            />
          </Frame>
        }
        topbar={
          <Frame Heading="h1" title={null}>
            {/* TODO: user info */}
            <Topbar
              name="Me"
              email="me@example.com"
              numberOfNotebooks={currentWorkspace.pads.items.length}
              onCreateNotebook={
                // TODO: create new notebook
                () => null
              }
              onLogout={
                // TODO: logout
                () => null
              }
            />
          </Frame>
        }
        notebookList={
          <Frame
            Heading="h1"
            title={null}
            fallback={<NotebookListPlaceholder />}
          >
            <NotebookList
              Heading="h1"
              notebooks={notebooks}
              onCreateNotebook={
                // TODO: create new notebook
                () => null
              }
              onDelete={
                // TODO: delete
                () => null
              }
              onDuplicate={
                // TODO: duplicate
                () => null
              }
              onImport={
                // TODO: import
                () => null
              }
            />
          </Frame>
        }
      />
    </Frame>
  );
};
export default Workspace;
