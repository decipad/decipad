import { FC, lazy, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { workspaces } from '@decipad/routing';
import { Frame } from './meta';
import { WorkspacesRedirect } from './url-compat';

const loadWorkspaces = () =>
  import(/* webpackChunkName: "workspaces" */ './workspaces/Workspaces');
const Workspaces = lazy(loadWorkspaces);

export const App: FC = () => {
  // prefetch
  useEffect(() => {
    loadWorkspaces();
  }, []);

  return (
    <Routes>
      <Route path="/" element={<Navigate replace to={workspaces({}).$} />} />
      <Route path="/workspaces/*" element={<WorkspacesRedirect />} />
      <Route
        path={`${workspaces.template}/*`}
        element={
          <Frame Heading="h1" title={null}>
            <Workspaces />
          </Frame>
        }
      />
    </Routes>
  );
};
