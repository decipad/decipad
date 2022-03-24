import { workspaces } from '@decipad/routing';
import { Routes, Route } from 'react-router-dom';
import { RedirectToDefaultWorkspace } from './RedirectToDefaultWorkspace';
import { Workspace } from './Workspace';

export const Workspaces: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<RedirectToDefaultWorkspace />} />
      <Route path={workspaces({}).workspace.template} element={<Workspace />} />
    </Routes>
  );
};
