import { SelectedTab } from '../../organisms/EditorSidebar/types';

export interface EditorSidebarToggleProps {
  readonly sidebarTab: SelectedTab;
  readonly setSidebarTab: any;
  readonly sidebarOpen: boolean;
  readonly setSidebarOpen: any;
}
