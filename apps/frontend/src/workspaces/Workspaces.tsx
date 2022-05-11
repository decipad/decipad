import { workspaces } from '@decipad/routing';
import { lazy, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Frame, RequireSession } from '../meta';
import RedirectToDefaultWorkspace from './RedirectToDefaultWorkspace';

const loadWorkspace = () =>
  import(/* webpackChunkName: "workspace" */ './workspace/Workspace');
const Workspace = lazy(loadWorkspace);

const Workspaces: React.FC = () => {
  // prefetch
  useEffect(() => {
    loadWorkspace();
  }, []);

  return (
    <RequireSession>
      <Routes>
        <Route
          path="/"
          element={
            <Frame Heading="h1" title={null}>
              <RedirectToDefaultWorkspace />
            </Frame>
          }
        />
        <Route
          path={workspaces({}).workspace.template}
          element={
            <Frame Heading="h1" title={null}>
              <Workspace />
            </Frame>
          }
        />
      </Routes>
    </RequireSession>
  );
};
export default Workspaces;
