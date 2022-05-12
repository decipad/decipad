import { workspaces } from '@decipad/routing';
import { FC } from 'react';
import { Navigate, useParams } from 'react-router-dom';

export const WorkspacesRedirect: FC = () => {
  const { '*': subpath } = useParams();
  return <Navigate replace to={`${workspaces({}).$}/${subpath}`} />;
};
