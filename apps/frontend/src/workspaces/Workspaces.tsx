import { workspaces } from '@decipad/routing';
import { Routes, Route } from 'react-router-dom';
import { RequireSession } from '../meta';
import { RedirectToDefaultWorkspace } from './RedirectToDefaultWorkspace';
import { Workspace } from './Workspace';

export const Workspaces: React.FC = () => {
  return (
    <RequireSession>
      <Routes>
        <Route path="/" element={<RedirectToDefaultWorkspace />} />
        <Route
          path={workspaces({}).workspace.template}
          element={<Workspace />}
        />
      </Routes>
    </RequireSession>
  );
};
