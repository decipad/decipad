import { useGetWorkspaces } from '@decipad/queries';
import { LoadingSpinnerPage, DashboardPlaceholder } from '@decipad/ui';
import { ErrorMessage } from 'libs/ui/src/atoms';
import { FC, useEffect, useState } from 'react';
import { Redirect, useHistory } from 'react-router-dom';

export function Home(): ReturnType<FC> {
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [error, setError] = useState<Error | undefined>(undefined);
  const query = useGetWorkspaces();
  const history = useHistory();
  const isRootPath = history.location.pathname === '/';

  useEffect(() => {
    if (isRootPath && !workspaceId) {
      query.refetch().then((res) => {
        if (res.error) {
          setError(res.error);
        } else if ((res.data?.workspaces.length || 0) > 0) {
          setWorkspaceId(res.data.workspaces[0].id);
        } else {
          setError(new Error('No workspaces found'));
        }
      });
    }
  }, [isRootPath, query, workspaceId]);

  if (workspaceId) {
    return <Redirect to={`/w/${workspaceId}`} />;
  }

  if (error) {
    return <ErrorMessage message={error.message} />;
  }

  if (isRootPath) {
    return <DashboardPlaceholder />;
  }

  return <LoadingSpinnerPage />;
}
