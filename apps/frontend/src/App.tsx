import { FC } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { workspaces } from '@decipad/routing';
import { Providers } from './meta';
import { Workspaces } from './workspaces/Workspaces';
import { WorkspacesRedirect } from './url-compat';

// TODO lazy load
// TODO Frame component

export const App: FC = () => {
  return (
    <Providers>
      <Routes>
        <Route path="/" element={<Navigate replace to={workspaces({}).$} />} />
        <Route path="/workspaces/*" element={<WorkspacesRedirect />} />
        <Route path={`${workspaces.template}/*`} element={<Workspaces />} />
      </Routes>
    </Providers>
  );
};
