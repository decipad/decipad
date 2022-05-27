import {
  Dashboard,
  DashboardTopbar,
  NotebookListPlaceholder,
} from '@decipad/ui';

export const DashboardPlaceholder: React.FC = () => (
  <Dashboard
    topbar={<DashboardTopbar name="" numberOfNotebooks={0} email="" />}
    sidebar={<></>}
    notebookList={<NotebookListPlaceholder />}
  />
);
