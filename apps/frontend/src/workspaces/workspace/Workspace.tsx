import { FC, lazy } from 'react';
import { Dashboard, NotebookListPlaceholder } from '@decipad/ui';
import { Frame } from '../../meta';

const loadTopbar = () => import(/* webpackChunkName: "topbar" */ './Topbar');
const Topbar = lazy(loadTopbar);
const loadSidebar = () => import(/* webpackChunkName: "sidebar" */ './Sidebar');
const Sidebar = lazy(loadSidebar);
const loadNotebookList = () =>
  import(/* webpackChunkName: "notebook-list" */ './NotebookList');
const NotebookList = lazy(loadNotebookList);

const Workspace: FC = () => {
  return (
    <Frame Heading="h1" title={null /* TODO notebook name */}>
      <Dashboard
        sidebar={
          <Frame Heading="h1" title={null}>
            <Sidebar
              Heading="h1"
              activeWorkspace={{
                id: '42',
                name: 'Active Workspace',
                numberOfMembers: 1,
              }}
              otherWorkspaces={[]}
            />
          </Frame>
        }
        topbar={
          <Frame Heading="h1" title={null}>
            <Topbar name="Me" email="me@example.com" numberOfNotebooks={0} />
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
              notebooks={[
                {
                  id: '42',
                  name: 'nb',
                  icon: 'Rocket',
                  iconColor: 'Catskill',
                  exportFileName: 'xprt',
                  exportHref: '/api/export-example',
                },
              ]}
            />
          </Frame>
        }
      />
    </Frame>
  );
};
export default Workspace;
