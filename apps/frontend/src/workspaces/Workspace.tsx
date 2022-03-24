import { FC } from 'react';
import {
  Dashboard,
  DashboardSidebar,
  DashboardTopbar,
  NotebookListPlaceholder,
} from '@decipad/ui';

// TODO lazy load
// TODO eliminate sidebar hrefs

export const Workspace: FC = () => {
  return (
    <Dashboard
      sidebar={
        <DashboardSidebar
          Heading="h1"
          activeWorkspace={{
            name: 'Active Workspace',
            numberOfMembers: 1,
            href: 'todo should not be needed',
          }}
          allNotebooksHref="todo should not be needed"
          preferencesHref="todo should not be needed"
          otherWorkspaces={[]}
        />
      }
      topbar={
        <DashboardTopbar
          name="Me"
          email="me@example.com"
          numberOfNotebooks={0}
        />
      }
      notebookList={<NotebookListPlaceholder />}
    />
  );
};
