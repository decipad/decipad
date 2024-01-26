import {
  DashboardTopbar,
  NotebookListPlaceholder,
} from '../../../shared/templates';
import { DashboardSidebarPlaceholder } from '../DashboardSidebarPlaceholder/DashboardSidebarPlaceholder';
import { Dashboard } from '../Dashboard/Dashboard';

export const DashboardPlaceholder: React.FC = () => (
  <Dashboard
    topbar={<DashboardTopbar />}
    sidebar={<DashboardSidebarPlaceholder />}
    notebookList={<NotebookListPlaceholder />}
  />
);
