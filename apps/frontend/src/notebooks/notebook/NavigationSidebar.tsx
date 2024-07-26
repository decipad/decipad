import { NavigationSidebar as NavigationComponentSidebar } from '@decipad/editor-components';
import { WorkspaceInfo } from '@decipad/react-contexts';
import { FC } from 'react';

export interface NavigationSidebarProps {
  readonly notebookId: string;
  readonly workspaceInfo: WorkspaceInfo;
}

const NavigationSidebar: FC<NavigationSidebarProps> = ({
  notebookId,
  workspaceInfo,
}) => {
  return (
    <NavigationComponentSidebar
      notebookId={notebookId}
      workspaceInfo={workspaceInfo}
    />
  );
};

export default NavigationSidebar;
