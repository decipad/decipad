import {
  useGetWorkspacesWithSharedNotebooksQuery,
  useGetWorkspaceNotebooksQuery,
} from '@decipad/graphql-client';
import {
  NumberCatalogItemType,
  Spinner,
  NavigationSidebar as UINavigationSidebar,
} from '@decipad/ui';
import { ErrorBoundary } from '@sentry/react';
import type { Dispatch, FC, ReactNode, SetStateAction } from 'react';

interface NavigationSidebarProps {
  readonly notebookId: string;
  readonly workspaceId: string;
  readonly items?: NumberCatalogItemType[];
  readonly children: ReactNode;
  readonly search: string;
  readonly setSearch: Dispatch<SetStateAction<string>>;
}

export const NavigationSidebar: FC<NavigationSidebarProps> = ({
  workspaceId,
  children,
  notebookId,
}) => {
  // todo: this should be a query for only sections
  const [result] = useGetWorkspacesWithSharedNotebooksQuery();
  const { data, fetching } = result;
  const isFetching = fetching || !data;
  const [wsNotebookResult] = useGetWorkspaceNotebooksQuery({
    variables: { workspaceId: workspaceId ?? '' },
  });

  if (isFetching) {
    return <Spinner />;
  }

  const { workspaces } = data;

  // change this if we need to support pagination in the future
  const workspaceNotebooks = wsNotebookResult.data?.pads.items;

  const sections = workspaces.find(
    (workspace) => workspace.id === workspaceId
  )?.sections;

  if (!sections) {
    return <></>;
  }

  return (
    <ErrorBoundary fallback={<></>}>
      <UINavigationSidebar
        notebookId={notebookId}
        sections={sections}
        numberCatalog={children}
        notebooks={workspaceNotebooks}
        workspaceId={workspaceId}
      />
    </ErrorBoundary>
  );
};
