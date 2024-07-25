import { useGetWorkspacesWithSharedNotebooksQuery } from '@decipad/graphql-client';
import { Spinner, NavigationSidebar as UINavigationSidebar } from '@decipad/ui';
import { ErrorBoundary } from '@sentry/react';
import type { FC } from 'react';

interface NavigationSidebarProps {
  readonly notebookId: string;
  readonly workspaceId: string;
}

export const NavigationSidebar: FC<NavigationSidebarProps> = ({
  workspaceId,
}) => {
  // todo: this should be a query for only sections
  const [result] = useGetWorkspacesWithSharedNotebooksQuery();
  const { data, fetching } = result;
  const isFetching = fetching || !data;

  if (isFetching) {
    return <Spinner />;
  }

  const { workspaces } = data;

  const workspaceInfo = workspaces.find(
    (workspace) => workspace.id === workspaceId
  );

  if (!workspaceInfo) {
    return <></>;
  }

  const { sections } = workspaceInfo;

  return (
    <ErrorBoundary fallback={<></>}>
      <UINavigationSidebar sections={sections} />
    </ErrorBoundary>
  );
};
