import { FC, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { workspaces } from '@decipad/routing';
import { ErrorPage, Frame } from './meta';
import { NotebookRedirect, WorkspaceRedirect } from './url-compat';

const loadWorkspaces = () =>
  import(/* webpackChunkName: "workspaces" */ './workspaces/Workspaces');
const Workspaces = lazy(loadWorkspaces);

// prefetch
loadWorkspaces();

export const App: FC = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate replace to={workspaces({}).$} />} />
      <Route
        path="/workspaces/:workspaceId/pads/*"
        element={<NotebookRedirect />}
      />
      <Route path="/workspaces/*" element={<WorkspaceRedirect />} />
      <Route
        path={`${workspaces.template}/*`}
        element={
          <Frame Heading="h1" title={null}>
            <Workspaces />
          </Frame>
        }
      />
      <Route path="*" element={<ErrorPage Heading="h1" wellKnown="404" />} />
    </Routes>
  );
};
